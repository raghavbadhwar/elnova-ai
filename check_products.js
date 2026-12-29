// Exercise the same fictional records across role transitions without a browser.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
function demo(sector){
  let render,roles,role=0,actions,query
  const ui={
    button:(label,fn)=>{actions.set(label,fn);return label},
    select:(label,choices,value,fn)=>{actions.set(label,fn);return value},
    rows:JSON.stringify,stats:JSON.stringify,image:()=>'',note:s=>s,safe:String,
    profile:{name:'Example'},go:index=>role=index
  }
  vm.runInNewContext(fs.readFileSync(__dirname+'/site/showroom/'+sector+'.js','utf8'),{
    studio:(labels,make)=>{roles=labels;render=make(ui)},
    document:{querySelector:()=>({value:query})}
  })
  function view(){actions=new Map();return render(role)}
  function run(...steps){
    for(const step of steps){
      view()
      if(roles.includes(step))role=roles.indexOf(step)
      else {
        const [key,val]=Array.isArray(step)?step:[step]
        const name=[...actions.keys()].find(label=>key instanceof RegExp?key.test(label):key===label)
        assert.ok(name,'Missing control '+key+' in '+roles[role])
        actions.get(name)(val)
      }
    }
    return view()
  }
  return {run,ask:text=>{query=text;return run('Ask')}}
}
const agency=demo('real-estate')
assert.doesNotMatch(agency.ask('3 BHK under 150 lakh near the metro'),/Park Row/)
assert.match(agency.ask('under 2 crore'),/Park Row/)
assert.match(agency.ask('Covered parking?'),/Flag for agent review/)
assert.match(agency.run('Lead inbox',/WhatsApp/,'Add to agent queue →','Assign Mira','Agent away','Assign Dev','Both agree · Confirm','Mark attended','Start negotiation','Record booking','Record completed sale'),/Closed/)
assert.match(agency.run('Lead inbox'),/Open existing enquiry/)
const clinic=demo('medical')
assert.match(clinic.run(['Reason','Clinical question'],'See the morning queue →','Calendar'),/Scheduling unavailable/)
assert.match(clinic.run('Reception',/Ref 012/,'Caller verified · Open calendar',/Mon 2 pm/,'Simulate scheduler outage'),/Scheduler offline/)
assert.match(clinic.run('Reconcile against scheduler',/Mon 2 pm/,'Simulate slot conflict','Reception'),/Fri 10 am/)
assert.doesNotMatch(clinic.run('Calendar',/Tue 9 am/,/Caller agrees/,'Approved SMS reminder','No messages requested'),/Approved SMS reminder/)
const hotel=demo('hospitality')
assert.doesNotMatch(hotel.run('Manager'),/Approve 2 pm/)
assert.match(hotel.run('Desk confirms replacement room'),/Approve 2 pm/)
assert.match(hotel.run('Approve 2 pm','Owner'),/206/)
console.log('Agency, clinic and hotel handoff checks passed.')

const visits=demo('real-estate')
assert.match(visits.ask('2 BHK under 1.5 crore with a swimming pool'),/Flag for agent review/)
assert.doesNotMatch(visits.run('Clear filters',/Park Row/,'Request viewing →','Assign Dev'),/Both agree/)
assert.match(visits.run('Find another slot'),/Travel buffer/)
assert.match(visits.run('Offer Sat 2 pm · Dev','Buyer and seller agree'),/Confirmed/)
assert.match(visits.run('Find another slot','Offer Sun 3 pm · Mira','Discard proposal'),/Sat 2 pm/)
assert.match(visits.run('Cancel visit'),/Cancelled/)
const recovery=demo('medical')
assert.match(recovery.run('Slot recovery','Verify and cancel appointment','Checks passed · Offer slot','Caller declines','Review next match','Checks passed · Offer slot','Caller accepts','Reception confirms booking','Closing report'),/Recovered visits",0/)
assert.match(recovery.run('Slot recovery','SMS permission verified','Opt out','Mark attended','Closing report'),/Recovered visits",1/)
assert.match(recovery.run('Calendar'),/Recovery · Attended/)
const inactive=demo('medical')
assert.doesNotMatch(inactive.run('Slot recovery','Verify and cancel appointment','Permission withdrawn'),/Checks passed/)
console.log('Calendar conflicts, unverified requirements, cancellation and waitlist checks passed.')
