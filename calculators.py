"""Monthly owner worksheets. All performance assumptions come from the visitor."""

worksheets = {
    '32Quick': (
        '', '', [('Extra completed sales per month', [
            ('quickUnits','Additional sales, averaged monthly','estimate'),
            ('quickMargin','Contribution per sale','money')])],
        'Potential change in contribution',
        'Multiply additional completed sales by contribution per sale. Divide extra annual sales by twelve if sales are irregular.',
        'Use contribution after agent splits and variable costs. Allow for the time between a site visit and a completed sale.'
    ),
    '31Quick': (
        '', '', [('Extra attended appointments per month', [
            ('quickUnits','Additional visits attended','estimate'),
            ('quickMargin','Contribution per attended visit','money')])],
        'Potential change in contribution',
        'Multiply extra attended visits by contribution after variable costs. Only include visits you have capacity to deliver.',
        'Exclude appointment changes that simply move existing visits. Use Appointment recovery to model capacity and attendance.'
    ),
    '33Quick': (
        '', '', [('Direct bookings per month', [
            ('quickUnits','Commission nights moved direct','count'),
            ('partnerFee','Commission per night','money'),
            ('directFee','Direct acquisition cost per night','money')])],
        'Potential reduction in distribution costs',
        'Multiply room nights moved direct by commission avoided less the direct acquisition cost per night.',
        'Keep the room rate constant. Include marketing and booking fees in direct costs. Count only nights that would otherwise earn commission.'
    ),
    '33Extras': (
        '', '', [('Guest extras per month', [
            ('eligible','Eligible stays','count'),
            ('uptake','Stays buying the extra today','%'),
            ('newUptake','Stays buying it in your scenario','%'),
            ('extraMargin','Contribution per order after fulfilment','money')])],
        'Potential change in contribution',
        'Multiply eligible stays by the change in uptake and contribution per order. Model one extra per stay, such as an airport transfer.',
        'Exclude upgrades already included in the room rate and check fulfilment capacity. Count only additional purchases.'
    ),
    32: (
        'What could a better response rate be worth?',
        'Use one month of enquiries. Test a different reply rate or attendance rate while keeping the rest of the pipeline fixed.',
        [
            ('Your enquiry pipeline', [
                ('leads', 'Total enquiries', 'count'),
                ('missed', 'Enquiries left unanswered', 'count'),
                ('qualify', 'Replies that lead to a qualified buyer', '%'),
                ('book', 'Qualified buyers who book a visit', '%'),
                ('attend', 'Booked visits attended', '%'),
                ('close', 'Attended visits that lead to a sale', '%'),
                ('margin', 'Net contribution per sale', 'money')]),
            ('Proposed follow-up', [
                ('recover', 'Unanswered enquiries you could reach', '%'),
                ('newAttend', 'New attendance rate for existing leads', '%')]),
            ('Recovered leads · optional', [
                ('reQualify','Recovered replies that qualify','%'),
                ('reBook','Qualified recovered buyers who book','%'),
                ('reAttend','Attendance among recovered bookings','%'),
                ('reClose','Recovered visits that lead to a sale','%')])
        ],
        'Potential change in contribution',
        'New replies equal unanswered enquiries × the share you could reach. Multiply replies by the qualification, booking and attendance rates to estimate attended visits. Multiply visits by the sale rate and contribution per sale.',
        'Blank recovered rates use the corresponding regular rates, including the proposed attendance rate. Fractional visits and sales are expected values across comparable months. A sale can take longer than a month. Exclude project costs from your contribution input.'
    ),
    33: (
        'Where does your hotel spend money and time?',
        'Compare channel costs or time spent on guest requests. Each worksheet stands alone, so a change in workload is visible even if the booking mix stays the same.',
        [
            ('Booking mix', [
                ('nights', 'Occupied room nights', 'count'),
                ('rate', 'Average room revenue per night', 'money'),
                ('partner', 'Room nights sold through commission channels', '%'),
                ('commission', 'Average commission on those bookings', '%'),
                ('direct', 'Direct acquisition cost as a share of revenue', '%'),
                ('shift', 'Commission room nights to move direct', '%')])
        ],
        'Potential reduction in distribution costs',
        'Room nights × commission share × share moved gives nights switched. Multiply those nights by the room rate and the difference between commission and direct acquisition rates.',
        'This two-channel model holds occupancy and rates fixed. All other nights are direct. Include direct marketing and booking fees in acquisition costs. Moving bookings can increase costs.'
    ),
    '33Time': (
        '', '',
        [
            ('Guest enquiries', [
                ('requests', 'Repetitive requests this month', 'count'),
                ('minutes', 'Staff time per request today', 'min'),
                ('after', 'Staff time per request in your scenario', 'min')])
        ],
        'Potential staff hours released',
        'Multiply monthly requests by total staff minutes per request, then divide by 60. Include the time spent assigning, following up and verifying completion across departments.',
        'Use one team or the whole hotel. Count each staff minute once. Redeploying staff time alone does not reduce payroll.'
    ),
    31: (
        'What could change at reception?',
        'Measure staff time or explore additional visits for one month. You can also use just the calls and tasks from peak periods. Keep patient details out.',
        [
            ('Reception workload', [
                ('calls', 'Incoming administrative calls', 'count'),
                ('missed', 'Missed calls needing a callback', 'count'),
                ('changes', 'Appointment changes', 'count'),
                ('forms', 'Registrations checked', 'count'),
                ('wage', 'Staffing cost per hour', 'money')]),
            ('Average minutes per task', [
                ('callback', 'Callback', 'pair'),
                ('change', 'Appointment change', 'pair'),
                ('form', 'Registration check', 'pair')])
        ],
        'Potential hours released',
        'For each task, multiply its monthly volume by minutes per task. Add the three totals and divide by 60. Multiply hours by the hourly cost to value capacity. Total incoming calls provide context for the missed share.',
        'Include all attempts in the time for one callback. Volumes stay fixed. Released time can cover other tasks. Payroll only falls if actual expenditure changes. Use aggregate figures only and leave patient details out.'
    ),
    '31Visits': (
        '', '',
        [
            ('Appointment demand', [
                ('unreached', 'Unreturned enquiries about appointments', 'count'),
                ('empty', 'Open slots, excluding cancellations', 'count'),
                ('cancelled', 'Cancelled slots still unfilled', 'count'),
                ('existing', 'Other booked appointments', 'count'),
                ('present', 'Attendance today', '%'),
                ('contribution', 'Contribution per attended visit', 'money')]),
            ('Proposed follow-up', [
                ('convert', 'Unreturned enquiries converted to bookings', '%'),
                ('refill', 'Cancelled slots filled from a separate waitlist', '%'),
                ('future', 'Attendance after reminders', '%')])
        ],
        'Potential change in contribution',
        'Recovered enquiries can only fill open slots. The waitlist fills cancellations only. Use different people for each group. Apply the proposed attendance rate to all bookings, then subtract current attended visits and multiply by contribution per visit.',
        'Use the same month throughout. Exclude rescheduled visits that simply move between slots. Count contribution after variable visit costs and before project costs. Fractional visits are expected values.'
    )
}


def field(key, label, unit):
    if unit == 'pair':
        return f'''<div class="calc-pair"><span>{label}</span>
            {field(key, label + ' today in minutes', 'now')}
            {field(key+'Next', label + ' in your scenario in minutes', 'next')}</div>'''
    pair = unit in ('now', 'next')
    mode = 'numeric' if unit == 'count' else 'decimal'
    ceiling = '100' if unit == '%' else '1440' if unit in ('min', 'now', 'next') else '999999999'
    optional = key in ('reQualify','reBook','reAttend','reClose','delay','ramp')
    if key in ('delay','ramp'):
        ceiling = '12'
    step = '1' if unit == 'count' else 'any'
    text = '' if pair else f'<span>{label}{" (%)" if unit=="%" else " (min)" if unit=="min" else ""}</span>'
    aria = f'aria-label="{label}"' if pair else ''
    return f'''<label>{text}<input id="calc-{key}" name="{key}" type="number" {aria} inputmode="{mode}"
        min="0" max="{ceiling}" step="{step}" autocomplete="off" placeholder="–" {"" if optional else "required"}></label>'''


def worksheet(key):
    _, _, groups, main, formula, caveats = worksheets[key]
    inputs = ''
    for heading, lines in groups:
        heads = '<div class="calc-pair calc-heads"><span></span><span>Today</span><span>Scenario</span></div>' if lines[0][-1] == 'pair' else ''
        group = f'<fieldset><legend>{heading}</legend>{heads}' + ''.join(field(*line) for line in lines) + '</fieldset>'
        if heading.startswith('Recovered leads'):
            group = f'<details class="calc-optional"><summary>Different conversion for recovered leads?</summary><small>Leave any rate blank to use the regular pipeline rate. Recovered bookings inherit the proposed attendance rate unless changed here.</small>{group}</details>'
        inputs += group
    return f'''<div data-sheet="{key}" data-title="{main}" hidden>{inputs}
      <div class="calc-method" hidden><p>{formula}</p><p>{caveats}</p></div></div>'''


def calculator(i):
    title, intro = worksheets[i][:2]
    options = {
        32: [(32, 'Sales pipeline'), ('32Quick', 'Quick estimate')],
        33: [(33, 'Direct bookings'), ('33Time', 'Staff workload'), ('33Extras', 'Guest extras'), ('33Quick', 'Quick estimate')],
        31: [(31, 'Reception time'), ('31Visits', 'Appointment recovery'), ('31Quick', 'Quick estimate')]
    }[i]
    modes = ''.join(f'<button type="button" data-mode="{key}">{label}</button>' for key, label in options) if len(options)>1 else ''
    inputs = ''.join(worksheet(key) for key, _ in options)
    costs = ''.join(field(key, label, 'money') for key, label in [
        ('setup', 'One-time implementation'),
        ('software', 'Monthly software and messaging'),
        ('support', 'Monthly support'),
        ('other', 'Other monthly operating expenses')])
    return f'''<section class="wrap" id="calculator" data-sector="{i}" aria-labelledby="calc-title">
    <div class="calc-intro"><h2 id="calc-title">{title}</h2><p>{intro}</p></div>
    <div class="calc-modes" role="group" aria-label="Choose a worksheet" hidden>{modes}</div>
    <p class="calc-guide">Short on figures? Start with Quick estimate. Use a detailed worksheet to test the assumptions. Keep results separate to avoid double counting.</p>
    <div class="calc-grid">
    <div class="calc-inputs" hidden>
      <div class="calc-tools"><label>Currency <select aria-label="Currency for all monetary values">
        <option>INR</option><option>USD</option><option>EUR</option><option>GBP</option><option>AED</option><option>CAD</option><option>AUD</option><option>SGD</option>
      </select></label><button type="button" class="calc-clear">Clear all ↺</button></div>
      <div class="calc-cases" role="group" aria-label="Your scenarios"><button type="button">Conservative</button><button type="button">Expected</button><button type="button">Optimistic</button></div>
      <small class="calc-hint">Complete one scenario. The first time you open another, it copies your figures for you to adjust. Keep today’s figures consistent.</small>
      {inputs}
      <button type="button" class="calc-toggle" aria-expanded="false" aria-controls="calc-costs">Include project costs and payback</button>
      <fieldset id="calc-costs" hidden><legend>Investment assumptions</legend>
        <small>Use your own budget or a quote. Include each cost once. Enter zero for any costs that do not apply.</small>
        <div class="calc-cash">{field('cash','Monthly payroll spending avoided','money')}
          <small>Only include spending you would actually avoid, such as paid overtime. Enter zero for time reassigned to other work.</small></div>
        {costs}
        <details class="calc-optional"><summary>Allow for setup and adoption</summary>
        <small>Enter up to 12 months for each phase. Leave blank for an immediate start. Operating costs run from month one.</small>
        {field('delay','Months before launch','count')}
        {field('ramp','Months at partial adoption','count')}
        </details>
      </fieldset>
      <button type="button" class="btn calc-run">Compare scenarios ↓</button>
      <small>Complete required fields, including zeros. This tab remembers worksheet figures until you reset them or close it.</small>
    </div>
    <div class="calc-summary">
      <noscript>Enable JavaScript to compare scenarios.</noscript>
      <div class="calc-paper" tabindex="-1" role="region" aria-label="Monthly comparison" hidden>
        <div class="calc-stamp"></div>
        <h3></h3>
        <div class="calc-value">—</div>
        <div class="calc-feedback" role="status" aria-atomic="true"></div>
        <div class="calc-net" aria-live="polite"></div>
        <div class="calc-table"></div>
        <small class="calc-disclaimer"></small>
      </div>
      <div class="calc-comparison"></div>
      <button type="button" class="calc-download" hidden>Download business case ↓</button>
      <small class="calc-caption" hidden>Includes all completed scenarios for this worksheet. Open the saved HTML file to read or print it locally.</small>
      <details><summary>How the estimate works</summary><div class="calc-formula"></div>
      <p>Monthly net equals the change in contribution, distribution savings or actual payroll savings less recurring project costs. Year one includes setup and twelve months of operating costs. During setup, benefits are zero. Each partial month adds an equal step toward full benefit in the following month. Payback tracks cumulative net benefit, assuming steady monthly results after adoption. Break-even covers all first-year costs. Allow separately for taxes, seasonality and financing.</p>
      <p>Changing currency only changes the label. No exchange rates are applied.</p></details>
    </div></div></section>'''
