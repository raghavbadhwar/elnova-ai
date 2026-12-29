"""Illustrative document inspection. This extract contains no client or payment data."""
from html import escape


def invoice(question, response):
    fields = [
        ('number', 'Invoice number', 'INV 042'),
        ('supplier', 'Supplier', 'Park Linen'),
        ('date', 'Invoice date', '12 Mar 2026'),
        ('order', 'Purchase order', 'PO 217'),
    ]
    source = ''.join(
        f'<div><dt>{name}</dt><dd data-origin="{key}">{value}</dd></div>'
        for key, name, value in fields
    )
    record = ''.join(
        f'<button type="button" data-field="{key}" aria-pressed="{str(key=="order").lower()}">'
        f'<span>{name}</span><strong>{value}</strong></button>'
        for key, name, value in fields
    )
    return f'''<section class="invoiceLab wrap" aria-labelledby="inspect-heading">
      <div class="invHeading"><h2 id="inspect-heading">Check a hotel laundry invoice</h2>
      <small>Illustrative example · No live records</small></div>
      <div class="invStage">
        <div class="invDesk">
          <div class="invPage">
            <div class="invTop"><h3>Invoice</h3><span>Source extract</span></div>
            <dl>{source}</dl>
            <div class="invGoods"><span>Item</span><span>Qty</span></div>
            <div class="invGoods"><span>Bed sheets · billed</span><span>26</span></div>
            <div class="invGoods"><span>Bed sheets · received</span><span>24</span></div>
            <div class="invFoot"><span aria-hidden="true"></span>01 / 01</div>
          </div>
          <div class="buyerSlip" hidden>Buyer reply <strong data-origin="buyer">PO 217</strong></div>
        </div>
        <div class="invCheck">
          <h3>Extracted fields</h3>
          <p>Select a field to find its source.</p>
          <div role="group" aria-label="Trace a field">{record}</div>
          <div class="invRoute" role="status"><strong>Finance review</strong>
            <span>Check the order against the original before posting.</span></div>
        </div>
        <svg class="invTrace" aria-hidden="true"><path/><circle r="3"/></svg>
      </div>
      <details><summary>{escape(question)}</summary>
        <p>{escape(response)}</p>
        <div class="invResolve" hidden>
          <span role="status"></span>
          <button type="button" class="btn">Simulate buyer reply</button>
        </div>
      </details>
    </section>'''
