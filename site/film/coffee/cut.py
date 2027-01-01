"""Coffee at eight. 25 frames per second. One story, two compositions."""
import numpy as np
from scene import Draw, finish, DEEP, MILK, MINT, TEAL, bgr
from rushes import FPS, grade, ramp, fill, inplace
from macro import detailed
from locations import live, before, morning, conversation, return_call, tomorrow
from devices import weighing, band
from sharing import setup, notice, alerted, log_call

DURATION=60
EDITS=[0,2.64,4.52,6.36,8.48,11.52,13.04,14.24,15.84,18.48,
       20.84,23.12,26.36,28,28.8,31.48,32.84,34.48,37.16,39.64,
       41.68,43.92,44.96,46.12,47.56,48.80,49.96,53.16,55.56,57.60,60]
def contact(at):
    """An ordinary phone contact on Mia's own phone. She places the call herself."""
    phone = np.full((2622, 1206, 3), bgr('F4F1EA'), np.uint8)
    g = Draw(phone)
    press = ramp(at, 37.86, 37.98)*(1-ramp(at, 38.02, 38.22))
    calling = ramp(at, 38.00, 38.22)
    g.text('Contacts', 70, 300, 50, TEAL, 560, False, 0)
    g.dot(540, 500, 104, 'DCE9E3')
    g.heart(540, 506, 50, TEAL)
    g.text('Dad’s surgery team', 540, 700, 80, DEEP, 470, True)
    g.box(110+8*press, 842+4*press, 970-8*press, 978-4*press, 68, TEAL)
    g.text('Call', 540, 930, 62, 'FFFFFF', 660, a=1-calling)
    g.text('Calling…', 540, 930, 62, 'FFFFFF', 660, a=calling)
    for n, label in enumerate(('Message', 'Notes')):
        g.line(110, 1090+n*118, 970, 1090+n*118, 'D9DED7', 1, 2)
        g.text(label, 114, 1166+n*118, 50, '425B60', 480, False, 0)
    g.taps(690, 912, at, 37.98, 40)
    return finish(g)


def ringing(at):
    """Tom's own phone ringing on the kitchen table."""
    phone = np.full((2622, 1206, 3), bgr('0B1E22'), np.uint8)
    g = Draw(phone)
    glow = .5+.5*np.sin((at-44.1)*7.4)
    g.dot(540, 760, 150+16*glow, '12363B')
    g.dot(540, 760, 118, '1B4A4D')
    g.heart(540, 768, 56, MINT)
    g.text('Surgery team', 540, 1040, 96, MILK, 430, True)
    g.text('Incoming call', 540, 1122, 52, 'A9C4C0', 480)
    g.dot(300, 1930, 92, 'D8503F')
    g.dot(780, 1930, 92+7*glow, '2FA36B')
    g.text('Decline', 300, 2092, 44, 'A9C4C0', 480)
    g.text('Answer', 780, 2092, 44, 'A9C4C0', 480)
    return finish(g)

def film(w,h,at):
    tall=h>w
    assert 0<=at<DURATION
    if at<6.36:return before(w,h,at)
    if at<14.24:return setup(w,h,at)
    if at<15.84:return morning(w,h,at-14.24)
    if at<18.48:return weighing(w,h,at-15.84)
    if at<20.84:return band(w,h,at-18.48)
    if at<23.12:return notice(w,h,at)
    if at<26.36:return alerted(w,h,at)
    if at<37.16:return conversation(w,h,at)
    if at<39.64:
        plate=inplace(6620404,6.7+at-37.98,contact(at))
        view=grade(fill(plate,w,h,.542,.47,1.07 if tall else 1.24),'glass')
        g=Draw(view)
        if tall:
            g.fade(0,0,0,536,DEEP,.96)
            g.text('Mia calls his team',540,195,78,MILK,475,True)
        else:
            g.fade(0,585,849,468,DEEP,.98)
            g.text('Mia calls',76,511,86,MILK,475,True,0)
            g.text('his team',76,603,86,MILK,475,True,0)
        return finish(g)
    if at<41.68:return live(8631661,1.15+at-39.64,w,h,'pen',.338 if tall else .428,.545,1.05 if tall else 1.22)
    if at<43.92:return live("window",.57+at-41.68,w,h,'east',.521,.46,1.05)
    if at<44.96:
        buzz=sum(np.exp(-((at-s-.19)/.16)**2) for s in (43.98,44.40))
        shake=buzz*np.sin(at*163)
        return detailed(w,h,at,ringing(at),1.01 if tall else .582,367+shake*1.2,
                        (-3 if tall else -5)+shake*.22,.048,light=at-33)
    if at<46.12:return return_call(w,h,at)
    if at<49.96:return log_call(w,h,at)
    return tomorrow(w,h,at)
