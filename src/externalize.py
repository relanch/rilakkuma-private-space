# -*- coding: utf-8 -*-
"""把 index.html 里内联的 data:image base64 抽取为独立图片文件，
并把 HTML 中的引用改成相对路径，从而显著减小首屏 HTML 体积。

用法: python externalize.py <输入html> <输出html> <assets目录>
示例: python externalize.py index.html index.html assets/gen
"""
import re, os, sys, base64, hashlib

PAT = re.compile(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)')

EXT = {'jpeg': 'jpg', 'jpg': 'jpg', 'webp': 'webp', 'png': 'png', 'gif': 'gif'}


def main(src, dst, assets_dir):
    with open(src, 'r', encoding='utf-8') as f:
        html = f.read()
    os.makedirs(assets_dir, exist_ok=True)
    mapping = {}
    written = 0

    def repl(m):
        nonlocal written
        mime, b64 = m.group(1), m.group(2)
        key = hashlib.md5(b64.encode('ascii')).hexdigest()[:16]
        if key in mapping:
            return mapping[key]
        ext = EXT.get(mime.lower(), mime.lower())
        fn = 'img_%s.%s' % (key, ext)
        with open(os.path.join(assets_dir, fn), 'wb') as out:
            out.write(base64.b64decode(b64))
        written += 1
        rel = 'assets/gen/' + fn
        mapping[key] = rel
        return rel

    new_html = PAT.sub(repl, html)
    with open(dst, 'w', encoding='utf-8') as f:
        f.write(new_html)

    print('unique images written:', written)
    print('total data URLs replaced:', len(PAT.findall(html)))
    print('html before (MB):', round(len(html.encode('utf-8')) / 1048576, 2))
    print('html after  (MB):', round(len(new_html.encode('utf-8')) / 1048576, 2))
    print('assets dir:', assets_dir)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
