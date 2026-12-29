"""One photo frame per exposure, with shared contact sheets for related images."""
def photo(key, eager=False):
    if isinstance(key,int):
        if 10 <= key <= 20 or key == 4:
            index = key - 10 if key != 4 else 11
            name = f'services{index//4+1}'
        elif 40 <= key <= 43:
            index, name = key-40, 'flows'
        else:
            index = min(key-21,7)
            name = f'press{index//4+1}'
        cls = f' sheet-photo q{index%4}'
    else:
        name, cls = key, ''
    loading = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return f'<span class="photo{cls}"><img {loading} decoding="async" alt="" src="/images/{name}.webp" width="1536" height="1024"></span>'
