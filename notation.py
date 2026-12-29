"""Line drawings for the workflow notation. Each drawing has the same scale and origin."""
def symbol(kind):
    def sheet(y):
        return f'M14 {y}l46 -23 46 23 -46 23Z'
    if kind=='intake':
        art=''.join(f'<path fill="var(--surface)" d="{sheet(y)}"/>' for y in [74,66,58,50])
        art+='<path d="M39 52l25 -12m-18 16 29 -14m-22 18 18 -9"/>'
    elif kind=='match':
        art=''.join(f'<path fill="var(--surface)" d="M{x} {y}l42 -21v54l-42 21Z"/>' for x,y in [(13,41),(28,48),(43,55),(58,62)])
        art+='<path d="M71 78l7 5 12 -22" stroke-width="3"/>'
    elif kind=='decision':
        art='<path d="M12 82l48 -24 25 13 22 -11M60 58V25M35 44l25 -12 25 12v12L60 69 35 56Z" stroke-dasharray="3 3"/><path fill="var(--surface)" d="M35 44l25 -12 25 12 -25 13Z M35 44v13l25 13 25 -13V44L60 57v13V57Z"/><path d="M60 32V14m-8 8 8 -8 8 8M11 75v8h10m78 -24h9v9"/>'
    elif kind=='report':
        art='<path d="M15 53l87 -43v57L15 110ZM25 90l19 -29 19 3 27 -42m-13 7 13 -7v15M25 100l67 -33"/>'
    elif kind=='handover':
        art='<path d="M12 69l37 -18 37 18 -37 19Z M12 69v12l37 19 37 -19V69M49 88v12M25 60V41l56 -28 26 13v40L86 77M25 41l24 12 58 -27M49 53v16m14 -26 13 -7m-6 -3 6 3v7"/>'
    elif kind=='stop':
        art='<path d="M12 87l90 -45" stroke-dasharray="3 3"/><path fill="var(--surface)" d="M31 76V22l8 -4 48 24v54l-8 4Z M79 100V46L31 22m48 24 8 -4"/><path d="M54 50v18m0 4v4" stroke-width="4"/>'
    else:
        art=''.join(f'<path fill="var(--surface)" d="M20 {y}v13c0 22 80 22 80 0v-13Z"/><ellipse fill="var(--surface)" cx="60" cy="{y}" rx="40" ry="16"/>' for y in [66,49,32])
        art+='<path d="M31 54v4m0 13v4m0 13v4" stroke-width="4"/>'
    return '<svg aria-hidden="true" viewBox="0 0 120 114" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">'+art+'</svg>'
