"""Rebuild the static illustrative documents with reportlab."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from textwrap import wrap
from pathlib import Path
Path('site/samples').mkdir(exist_ok=True)
hotel=[
 ('review','Opportunity review',[
 ('Where the time goes', [('Example workload','300 laundry invoices per month. Each takes six minutes to compare with a delivery record.'),('30 hours today','300 × 6 minutes ÷ 60. Keep a separate record of the time spent resolving disputes.'),('A possible 12 hours back','If 80% are eligible and those take half as long, 30 × 0.8 × 0.5 = 12 hours. This is a scenario, not a measured saving.')]),
 ('What to test first',[('One supplier','Start with Park Linen. Use fictional copies of ten invoices and their delivery receipts.'),('Check the exception','Invoice INV 042 bills for 26 sheets. The delivery record shows 24. Hold the invoice and show both records to finance.'),('Keep a baseline','Compare review minutes and missed discrepancies against manual checks. Stop if errors rise.')])]),
 ('audit','Workflow audit',[
 ('Follow one invoice',[('01   Receiving','Housekeeping counts 24 sheets. The signed delivery record is filed under purchase order PO 217.'),('02   Accounts','Park Linen bills 26 sheets on invoice INV 042. Finance needs the delivery record before it can post the invoice.'),('03   Approval','The finance lead checks the two-sheet difference. Payment stays on hold until the supplier resolves it.')]),
 ('Rank the opportunities',[('First   Match records','High volume, clear reference. Link invoices to purchase orders and delivery notes. Keep originals visible.'),('Second   Flag exceptions','Route differences and missing references to the finance lead. Preserve the reasons for each hold.'),('Defer   Payment','Payment approval remains a staff decision. The pilot has no permission to move funds.')]),
 ('Check the business case',[('Example baseline','300 invoices at six minutes each take 30 staff hours a month. Confirm these figures with a timed sample.'),('Sensitivity','If 80% qualify, saving 25%, 50% or 75% on eligible work would recover 6, 12 or 18 hours per month.'),('Costs to include','Multiply recovered hours by the relevant labour cost. Deduct licences, usage, support and the cost of handling exceptions. Compare the balance with setup costs.')]),
 ('Agree the pilot',[('Scope','One supplier, one finance reviewer, read-only access to test records. Start with synthetic data.'),('Acceptance','Every mismatch must be held. A retry must never duplicate a record. The reviewer can trace each result back to its source.'),('Decision','Proceed only if review time falls without missed exceptions. Otherwise revise the matching rules or stop.')])]),
 ('build','Implementation proposal',[
 ('Scope and exclusions',[('Deliverable','A review queue for Park Linen invoices. Match each invoice to its purchase order and receipt. Highlight missing or different quantities.'),('Your team','Nominate a finance reviewer, supply test records and agree access permissions. Staff retain payment approval.'),('Commercial terms','Agree a written scope, delivery schedule and one-time setup quote before the build. Review ongoing usage and support separately.')]),
 ('Release milestones',[('01   Prototype','Review a sample invoice, a duplicate and a missing delivery note together. Record the expected decision for each.'),('02   Staff testing','Run alongside the manual process. The finance lead signs off only after checking accuracy and handling time.'),('03   Handover','Train staff, document ownership, rehearse a rollback and agree support. Expansion requires a separate decision.')])])]
def documents(medical):
    task,staff,tool=('callbacks','reception','callback queue') if medical else ('viewing requests','the listing agent','property calendar')
    count,minutes,hours,recovery=(150,5,12.5,5) if medical else (90,10,15,6)
    issue='A caller asks to move an appointment. Reception has a number and preferred window, but has yet to verify identity.' if medical else 'Anya requests a Saturday viewing at Grove Court. The agent is on another visit and seller access is unconfirmed.'
    action='Record a preferred callback window. Keep clinical information outside the queue.' if medical else 'Keep the property, budget and preferred time in one record. Flag a possible duplicate before contacting the buyer.'
    gate='Reception verifies identity and agrees a replacement before changing the original slot.' if medical else 'The listing agent checks seller access and the calendar before confirming anything to Anya.'
    risk='A time conflict must leave the current appointment in place.' if medical else 'A missing access approval must leave the viewing pending.'
    outcome='completed callbacks' if medical else 'confirmed viewings'
    base=f'{count} {task} at {minutes} minutes each = {hours} staff hours a month. Check these sample inputs against a timed batch.'
    savings=f'If 80% of tasks qualify and each takes half as long, {hours} × 0.8 × 0.5 = {recovery} hours recovered each month. This is an assumption to test.'
    measure=f'Compare {outcome}, staff minutes and exceptions in two similar periods. Stop if errors rise.'
    flow=('Follow one request',[('Incoming request',issue),('AI prepares',action),('Staff decision',gate)])
    test=('Acceptance checks',[('Routine case',gate),('Exception',risk),('Before expanding',measure)])
    costs=('Check the business case',[('Illustrative workload',base),('Middle scenario',savings),('Running costs','Compare time recovered with software, usage charges and staff review time. Check one-off setup and training costs separately.')])
    return [
      ('review','Opportunity review',[costs,flow]),
      ('audit','Workflow audit',[flow,('Rank the opportunities',[('First',action),('Second',f'Flag unresolved items for {staff} in the {tool}. Use the original record to prevent repeated follow-ups.'),('Keep with staff',gate)]),costs,test]),
      ('build','Implementation proposal',[('Scope and milestones',[('01   Prototype',f'Connect a test {tool} to one intake channel. '+action),('02   Staff review',gate+' Train the team and rehearse a rollback.'),('03   Handover','Agree milestones, setup fee, support and usage costs before signing. Document ownership and give staff a way to pause the workflow.')]),test])]
def write(key,heading,chapters,sector):
 c=Canvas('site/samples/'+key+'.pdf',pagesize=(595,842),invariant=1)
 c.setTitle('Elnova AI | '+heading+' | Illustrative example')
 def text(x,y,s,size=13,font='Helvetica',color='#141724'):
  c.setFillColor(HexColor(color));c.setFont(font,size);c.drawString(x,y,s)
 for i,(title,rows) in enumerate(chapters):
  text(43,777,'Elnova AI',22,'Helvetica-Bold')
  text(344,779,sector+'    /    SAMPLE',10,'Courier','#334DB4')
  c.setStrokeColor(HexColor('#CCD3E5')); c.line(43,753,552,753)
  text(43,701,heading.upper(),11,'Courier','#334DB4')
  text(43,646,title,36,'Times-Italic')
  for j,(name,body) in enumerate(rows):
   y=575-j*151
   c.setFillColor(HexColor('#E5EBFF'));c.roundRect(44,y-4,6,20,3,fill=1,stroke=0)
   text(62,y,name,17,'Helvetica-Bold')
   for k,line in enumerate(wrap(body,72)):text(62,y-28-19*k,line,13,'Helvetica','#374155')
  c.line(43,107,552,107)
  text(43,79,'Illustrative example with fictional records. No client results or binding terms.',11)
  text(43,49,'elnova@elnovaai.com',11,'Helvetica','#334DB4')
  text(505,49,f'{i+1} / {len(chapters)}',11,'Courier')
  c.showPage()
 c.save()

for prefix,sector,docs in [('', 'HOTEL OPERATIONS',hotel), ('medical-', 'PRACTICE RECEPTION',documents(True)), ('real-estate-', 'PROPERTY SALES',documents(False))]:
 for key,title,pages in docs:
  write(prefix+key,title,pages,sector)
