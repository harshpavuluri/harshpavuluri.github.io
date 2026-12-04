#!/usr/bin/env python3
# Stats from IBM Bob conversations exported as markdown: model turns, tool calls by category,
# file re-reads and context summaries, in total and per user request.
# Usage: python3 bob-transcript-stats.py <conversation.md> [...]
import re, sys, json, collections
NAV = {'read_file','grep','list_files','GetSymbolsOverview','search_files','list_code_definition_names','codebase_search'}
EDIT = {'apply_diff','write_file','search_and_replace','insert_content','str_replace_placeholder','str_replace_based_editor'}
READCMD = re.compile(r'^(cat|head|tail|grep|rg|find|ls|sed -n|wc|tree|awk|test -f|file)\b')
def classify(name, arg):
    if name in NAV: return 'nav'
    if name in EDIT: return 'edit'
    if name.startswith('mcp__chrome-devtools'): return 'browser'
    if name == 'execute_command':
        cmd = arg
        while True:
            m = re.match(r'^\s*(cd \S+|setopt \S+|set -a;?)\s*(&&|;)\s*', cmd)
            if not m: break
            cmd = cmd[m.end():]
        if re.match(r'^\s*sed -i|^\s*python3 -', cmd): return 'shell_other'
        return 'nav' if READCMD.match(cmd.strip()) else 'shell_other'
    return 'other'

def parse(path):
    lines = open(path, encoding='utf8').read().split('\n')
    segs = []; cur = None; role = None
    for i, l in enumerate(lines):
        if l.startswith('### 👤 User'):
            role = 'user'; j = i + 1
            while j < len(lines) and not lines[j].strip(): j += 1
            text = lines[j].strip()
            cont = text.lower() == 'continue'
            if cur is None or not cont:
                cur = dict(request=text[:90], turns=0, calls=collections.Counter(), first_edit_at=None, nav_before_edit=0, files=collections.Counter(), continues=0, condenses=0)
                segs.append(cur)
            else:
                cur['continues'] += 1
        elif l.startswith('### 🤖 Assistant'):
            role = 'assistant'; cur['turns'] += 1
        elif l.startswith('## Goal'):
            cur['condenses'] += 1
        else:
            m = re.match(r'^> 🔧 \*\*([^*]+)\*\* — ?(.*)$', l) or re.match(r'^> 🔧 \*\*([^*]+)\*\*\s*$', l)
            if m and cur is not None:
                name = m.group(1); arg = m.group(2) if m.lastindex and m.lastindex >= 2 else ''
                c = classify(name, arg)
                cur['calls'][c] += 1
                if c == 'edit' and cur['first_edit_at'] is None:
                    cur['first_edit_at'] = sum(cur['calls'].values())
                if c == 'nav' and cur['first_edit_at'] is None:
                    cur['nav_before_edit'] += 1
                if name == 'read_file':
                    cur['files'][arg.strip()] += 1
    return segs

def total(segs):
    t = dict(turns=0, calls=collections.Counter(), files=collections.Counter(), continues=0, condenses=0, requests=len(segs))
    for s in segs:
        t['turns'] += s['turns']; t['calls'] += s['calls']; t['files'] += s['files']
        t['continues'] += s['continues']; t['condenses'] += s['condenses']
    return t

for p in sys.argv[1:]:
    segs = parse(p); t = total(segs)
    c = t['calls']; nav, edit = c['nav'], c['edit']
    reads = sum(t['files'].values()); distinct = len(t['files'])
    print('=====', p.split('/')[-1])
    print(json.dumps(dict(
        user_requests=t['requests'], llm_turns=t['turns'], continues=t['continues'], context_condenses=t['condenses'],
        tool_calls=sum(c.values()), by_category=dict(c),
        nav_per_edit=round(nav/edit, 2) if edit else None,
        read_file_calls=reads, distinct_files_read=distinct, rereads=reads-distinct,
        turns_per_edit=round(t['turns']/edit, 2) if edit else None,
        top_reread=t['files'].most_common(5)), indent=1))
    print('-- per request (turns | nav | edit | browser | shell | nav before first edit | continues | condenses)')
    for s in segs:
        c2 = s['calls']
        print(f"{s['turns']:4} | {c2['nav']:3} | {c2['edit']:3} | {c2['browser']:3} | {c2['shell_other']:3} | {s['nav_before_edit'] if s['first_edit_at'] else '-':>3} | {s['continues']} | {s['condenses']} | {s['request'][:70]}")
