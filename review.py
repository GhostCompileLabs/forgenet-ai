from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width,height in [(1440,960),(390,844)]:
  p=b.new_page(viewport={'width':width,'height':height})
  p.set_default_timeout(4500)
  p.on('pageerror',lambda e:print(e))
  p.goto(os.getenv('SITE','http://localhost:5173/forgenet-ai/'),wait_until='networkidle')
  def snap(name,full=False):
   p.evaluate('document.fonts.ready')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.screenshot(path=f'screenshots/{name}-{width}.png',full_page=full)
  snap('Overview')
  if width==390:
   p.locator('tbody button').nth(2).focus()
   p.keyboard.press('Enter')
  else:
   p.locator('.node').filter(has_text='Cloud Engineering').first.click()
  p.wait_for_selector('aside')
  snap('Inspector')
  p.keyboard.press('Escape')
  if width==390:
   p.get_by_text('Graph',exact=True).click()
   assert p.locator('.node').count()==5
   snap('Graph',True)
  p.get_by_text('Export briefing').click()
  p.reload(wait_until='networkidle')
  snap('Briefing',True)
  if width==1440:p.pdf(path='ForgeNet-Briefing.pdf',prefer_css_page_size=True,print_background=True)
  assert p.locator('article').count()==2
  p.locator('.printbar a').click()
  p.keyboard.press('Control+k')
  p.locator('dialog input').fill('Maya Chen')
  p.locator('dialog .row').first.click()
  assert 'Network engineer' in p.locator('aside').inner_text()
  p.keyboard.press('Escape')
  if width==1440:
   p.get_by_label('Relationships',exact=True).select_option('Collaboration')
   p.wait_for_timeout(160)
   p.reload(wait_until='networkidle')
   assert p.get_by_label('Relationships',exact=True).input_value()=='Collaboration'
   p.get_by_text('Filters',exact=True).click()
   p.get_by_label('Quick query').select_option('Available AI mentors')
   p.locator('.filters .primary').click()
   assert p.locator('.node').count()>1
   p.locator('nav a').nth(1).click()
   assert 'Not yet built in this iteration' in p.locator('main').inner_text()
  p.close()
