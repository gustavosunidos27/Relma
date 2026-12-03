"""Testes automáticos do Relma (Playwright). Uso:
   sh tests/montar_local.sh && python3 -m http.server 8765 -d _site &   python3 tests/teste_app.py
"""
import asyncio, sys
from playwright.async_api import async_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
falhas = []
def ok(cond, nome):
    print(('OK   ' if cond else 'FALHA ') + nome)
    if not cond: falhas.append(nome)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1600, 'height': 900})
        pg = await ctx.new_page()
        erros = []; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(U); await pg.wait_for_timeout(1500)
        ok(await pg.title() == 'Relma', 'título Relma')
        ok(await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!r&&!!r.active)"), 'service worker ativo')
        man = await pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
        ok(man['name'] == 'Relma' and len(man['icons']) >= 3, 'manifest com nome e ícones')
        # varredura + piscada pelo teclado
        await pg.click('#goKey'); await pg.wait_for_timeout(2500)
        async def pisca(ms=500):
            await pg.keyboard.down('Space'); await pg.wait_for_timeout(ms); await pg.keyboard.up('Space')
        await pisca(); await pg.wait_for_timeout(1000); await pisca(); await pg.wait_for_timeout(1300)
        ok(await pg.text_content('#text') == 'a', 'piscada escolhe a letra A')
        # funciona sem internet depois de aberto uma vez
        await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1000)
        ok(await pg.title() == 'Relma' and await pg.is_visible('#goKey'), 'abre sem internet')
        await ctx.set_offline(False)
        # frases
        await pg.click('#goKey'); await pg.click('text=FRASES'); await pg.wait_for_timeout(300)
        ok('Cuidados' in await pg.inner_text('#board'), 'categorias de frases')
        # cópia de segurança aparece nos ajustes
        await pg.click('#btnCfg'); await pg.wait_for_timeout(300)
        ok('Cópias de segurança' in await pg.inner_text('#cfg'), 'seção de cópias de segurança')
        ok(not erros, 'sem erros de script ' + ('; '.join(erros) if erros else ''))
        await b.close()
    print('\n' + ('TUDO CERTO' if not falhas else f'{len(falhas)} FALHA(S)'))
    sys.exit(1 if falhas else 0)
asyncio.run(main())
