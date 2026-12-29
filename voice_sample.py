"""Local fictional calls with timestamps from the Kokoro renders."""
import re
from pathlib import Path

calls={
    'hospitality':('Hotel reception','A room for two.','After midnight.','Guest','arrival','wave',15.765,[0,2.837,7.211,10.987],[
        'Hi, do you have a room for two tonight?',
        'We have a garden room free. Would you like a king bed or two singles?',
        'Two singles, please. Can we check in after midnight?',
        'Let me check with the night manager before we confirm. Can I put you on hold?']),
    'real-estate':('Property enquiry','A Saturday visit.','One open question.','Buyer','real-estate','real-estate',17.472,[0,4.821,8.555,12.459],[
        'I saw the apartment near the park. Could I visit on Saturday?',
        'The agent has an opening at eleven. Would that suit you?',
        'Yes, and could you check if there is visitor parking?',
        'I’ll request eleven and ask the agent to confirm parking before you travel.']),
    'medical':('Practice reception','A change of plans.','A private callback.','Caller','medical','medical',20.715,[0,5.099,10.688,13.355],[
        'I missed my appointment reminder. Can I move my visit to Thursday?',
        'I can arrange a callback from reception. Please leave medical details out of the message.',
        'Could someone call me after two?',
        'Of course. I’ll ask reception to call after two. Your original appointment stays in place until they confirm.'])
}

def section():
    shell=Path('studio/atelier/voice.html').read_text()
    groups=''
    for slug,(name,title,em,speaker,audio,wave,duration,times,lines) in calls.items():
        transcript=''.join(f'<li data-start="{start}"><span>{speaker if i%2==0 else "Assistant"}</span>{line}</li>' for i,(start,line) in enumerate(zip(times,lines)))
        levels=','.join(re.findall(r'v(\d+)',Path('site/sample/'+wave+'.svg').read_text()))
        groups+=shell.replace('data-call=""',f'data-call="{slug}" data-duration="{duration}" data-levels="{levels}"'+(' hidden' if slug!='real-estate' else '')).replace('NAME',name).replace('TITLE',title).replace('EMPHASIS',em).replace('SLUG',slug).replace('AUDIO',audio).replace('WAVE',wave).replace('LINES',transcript)
    return '<link rel="stylesheet" href="/sample/call.css"><section id="voice" aria-label="Sample calls">'+groups+'</section><script defer src="/sample/call.js"></script>'
