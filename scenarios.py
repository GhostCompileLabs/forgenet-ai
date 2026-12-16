from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [1440,390]:
  p=b.new_page(viewport={'width':width,'height':940})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(5000)
  def go(tab):
   p.goto(os.getenv('SITE','http://localhost:5173/forgenet-ai/')+'#/'+tab)
   p.get_by_role('heading',name=tab,exact=True).first.wait_for()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),tab
   assert not errors,errors
  def button(name):return p.get_by_role('button',name=name,exact=True).first
  def submit(name):
   with p.expect_event('load'):button(name).click()
   p.locator('main').wait_for()
  for t in ['Engineering Directory','Mentor Matching','Team Builder','Communities','Knowledge Exchange','Recognition','Leadership Insights','Evaluation Lab','Reports']:
   go(t)
   if t=='Team Builder':
    button('Generate team').click()
    button('Save team').wait_for()
   if t in ['Team Builder','Mentor Matching']:p.screenshot(path='screenshots/'+t.split()[0]+str(width)+'.png')
  go('Engineering Directory')
  button('New engineer').click()
  p.get_by_label('Synthetic name').fill('Test Member')
  submit('Save profile')
  assert 'Test Member' in p.locator('main').inner_text()
  go('Team Builder')
  button('Generate team').click()
  submit('Save team')
  go('Mentor Matching')
  p.once('dialog',lambda dialog:dialog.accept('Study routing'))
  submit('Assign')
  assert 'Study routing' in p.locator('main').inner_text()
  go('Evaluation Lab')
  submit('Run benchmark')
  assert 'Hybrid' in p.locator('main').inner_text()
  go('Reports')
  with p.expect_download() as info:button('CSV').click()
  assert 'Test Member' in open(info.value.path()).read()
  p.once('dialog',lambda dialog:dialog.accept('RESET'))
  button('Reset demo').click()
  p.get_by_text('Who knows what?',exact=True).wait_for()
  go('Engineering Directory')
  assert 'Test Member' not in p.locator('main').inner_text()
  assert not errors,errors
  print(width,'passed')
  p.close()
