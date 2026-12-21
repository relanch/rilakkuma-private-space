# -*- coding: utf-8 -*-
"""把 template.html 的占位符替换为素材 JSON，并注入 app.js，生成最终 index.html。"""
import io, os

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)


def read(name):
    with io.open(os.path.join(BASE, name), 'r', encoding='utf-8') as f:
        return f.read()


tpl = read('template.html')
app = read('app.js')

repl = {
    '%%MZC%%': read('__MZC_PHOTOS__.json').strip(),
    '%%DISH%%': read('__DISH_IMAGES__.json').strip(),
    '%%ASSETS%%': read('assets.json').strip(),
    '%%ASSETS2%%': read('assets2.json').strip(),
    '%%PHOTOS%%': read('photos100.json').strip(),
    '%%PROXY%%': '"/audio-proxy"',
    '%%GALLERY%%': read('bearGallery.json').strip(),
    '%%FAVICON%%': read('favicon.json').strip(),
}
for k, v in repl.items():
    tpl = tpl.replace(k, v)

tpl = tpl.replace('__JS__', app)

out = os.path.join(ROOT, 'christmas-bear-site', 'index.html')
with io.open(out, 'w', encoding='utf-8') as f:
    f.write(tpl)

print('built:', out)
print('size(MB):', round(os.path.getsize(out) / 1048576, 2))

# 外置内联 base64 图片为独立文件，显著减小首屏 HTML 体积，
# 避免手机内置浏览器解析超大内联脚本时卡死（JS 不执行只剩静态骨架）。
# 若 externalize.py 存在则自动执行；生成的 assets/gen 目录需随 index.html 一起发布。
ext_script = os.path.join(BASE, 'externalize.py')
if os.path.exists(ext_script):
    import subprocess, sys
    assets_dir = os.path.join(ROOT, 'christmas-bear-site', 'assets', 'gen')
    subprocess.check_call([sys.executable, ext_script, out, out, assets_dir])
    print('externalized images ->', assets_dir)
    print('final size(MB):', round(os.path.getsize(out) / 1048576, 2))
