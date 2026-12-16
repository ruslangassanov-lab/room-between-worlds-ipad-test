"""Combine the two fixed-rate 3D sequences and original stereo cues into in-game MP4s.
Run after score.py and render.cjs: python3 cinema/mux.py path-to-sequences
"""
from pathlib import Path
import json
import subprocess as sp
import sys
import wave

base = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
for scene, seconds in [('clock',8),('crossing',10)]:
    folder=base / scene
    files=[f'{i:04d}.jpg' for i in range(60*seconds)]
    assert sorted(p.name for p in folder.glob('*.jpg'))==files, f'Incomplete frames in {scene}'
    audio=base / (scene+'.wav')
    with wave.open(str(audio)) as track:
        assert track.getnchannels()==2 and track.getframerate()==48000
        assert track.getnframes()==seconds*48000
    output=root / 'quay' / (scene+'.mp4')
    temp=output.with_suffix('.partial.mp4')
    sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','60','-i',str(folder/'%04d.jpg'),
            '-i',str(audio),'-map','0:v:0','-map','1:a:0',
            '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
            '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
            '-c:v','libx264','-preset','fast','-crf','17','-profile:v','high','-level','4.2',
            '-maxrate','16M','-bufsize','24M','-g','60','-movflags','+faststart',
            '-af','volume=-6dB','-c:a','aac','-b:a','192k','-ar','48000',str(temp)],check=True)
    metadata=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(temp)]))
    video,sound=metadata['streams']
    assert [video[k] for k in ('width','height','codec_name','pix_fmt','avg_frame_rate')]==[1920,1080,'h264','yuv420p','60/1']
    assert int(video['nb_frames'])==seconds*60
    assert sound['codec_name']=='aac' and sound['channels']==2 and sound['sample_rate']=='48000'
    for stream in [video,sound]:
        assert abs(float(stream['duration'])-seconds)<.022 and abs(float(stream['start_time']))<.022
    times=sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time',
                           '-of','csv=p=0',str(temp)]).splitlines()
    assert len(times)==seconds*60
    assert all(abs(offset-i/60)<.00001 for i,offset in enumerate(sorted(map(float,times))))
    sp.run(['ffmpeg','-xerror','-v','error','-i',str(temp),'-f','null','-'],check=True)
    temp.replace(output)
    print(output.name,output.stat().st_size,video['nb_frames'],'frames',sound['duration'],'s',flush=True)
