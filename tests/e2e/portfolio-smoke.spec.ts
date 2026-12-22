import { expect, test, type Locator, type Page } from '@playwright/test';

const projectRoutes = [
  { path: 'moon-miners', title: 'CMU Moon Miners' },
  { path: 'emit-lab', title: 'EMIT Lab' },
  { path: 'spirit-buggy', title: 'SPIRIT Buggy' },
  { path: 'moon-ranger', title: 'MoonRanger' },
  { path: 'rethink-the-rink', title: 'Rethink the Rink' },
  { path: 'first-global-uae', title: 'FIRST Global Team UAE 2024' },
  { path: 'skyryder', title: 'Skyryder' },
  { path: 'flight-simulator', title: 'Flight Simulator' },
  { path: 'halcon', title: 'HALCON · Aerodynamics Internship' },
  { path: 'surface-frame', title: 'SurfaceFrame' },
] as const;

async function visit(page: Page, path: string) {
  await page.goto(`./#/${path}`);
}

test.describe('portfolio smoke tests', () => {
  test('shows skill evidence and opens project links on a narrow screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('./');

    const skills = page.getByRole('group', { name: 'Skills' });
    await expect(skills.getByRole('button', { name: 'Field testing', pressed: true })).toBeVisible();
    await expect(page.getByText(/aligned Leica ground travel/i)).toBeVisible();

    const cad = skills.getByRole('button', { name: 'Mechanical CAD' });
    await cad.focus();
    await page.keyboard.press('Enter');
    await expect(cad).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(/Redesigned the stereo camera shroud for MoonRanger/)).toBeVisible();
    await expect(page.getByText(/aligned Leica ground travel/i)).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Vian-G');

    const caseStudies = page.getByRole('group', { name: 'Case studies' });
    await expect(caseStudies.getByRole('link')).toHaveCount(5);
    await skills.getByRole('button', { name: 'Embedded controls' }).click();
    await expect(page.getByText(/latched fault shutdown/)).toBeVisible();
    await expect(caseStudies.getByRole('link', { name: 'SPIRIT Buggy' })).toHaveAttribute('href', '#/projects/spirit-buggy');
    await skills.getByRole('button', { name: 'Simulation & analysis' }).click();
    await expect(page.getByText(/connected it to a 3D Ursina interface/)).toBeVisible();
    await expect(caseStudies.getByRole('link', { name: 'Flight Simulator' })).toHaveAttribute('href', '#/projects/flight-simulator');
    await caseStudies.getByRole('link', { name: 'MoonRanger' }).click();
    await expect(page).toHaveURL(/#\/projects\/moon-ranger$/);
    await expect(page.getByRole('heading', { level: 1, name: /MoonRanger/ })).toBeVisible();
  });

  test('renders the primary pages', async ({ page }) => {
    await visit(page, '');
    await expect(page.getByRole('heading', { name: /Vian Garg/ })).toBeVisible();

    await visit(page, 'projects');
    await expect(page.getByRole('heading', { name: 'Engineering work' })).toBeVisible();

    await visit(page, 'about');
    await expect(page.getByRole('heading', { name: 'Vian Garg' })).toBeVisible();

    await visit(page, 'academics');
    await expect(page.getByRole('heading', { name: /Academic/ })).toBeVisible();

    await visit(page, 'resume');
    await expect(page.getByRole('heading', { name: /sum/ })).toBeVisible();
  });

  test('supports skipping navigation and moves focus into a newly opened route', async ({ page }) => {
    await visit(page, '');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Projects' }).click();
    await expect(page.getByRole('heading', { name: 'Engineering work' })).toBeVisible();
    await expect(page.getByRole('main')).toBeFocused();
  });

  for (const project of projectRoutes) {
    test(`renders project: ${project.path}`, async ({ page }) => {
      await visit(page, `projects/${project.path}`);
      await expect(page.getByRole('heading', { level: 1, name: new RegExp(project.title) })).toBeVisible();
      await expect(page.getByText('Overview', { exact: true })).toBeVisible();
      const navigation = page.getByRole('navigation', { name: 'Project navigation' });
      await expect(navigation.getByRole('link')).toHaveCount(projectRoutes.length);
      await expect(navigation.locator('[aria-current="page"]')).toHaveAttribute('href', `#/projects/${project.path}`);
    });
  }

  test('moves between adjacent projects', async ({ page }) => {
    await visit(page, 'projects/moon-miners');
    for (let step = 1; step <= projectRoutes.length; step++) {
      const project = projectRoutes[step % projectRoutes.length];
      await page.getByTestId('nav-next').click();
      await expect(page).toHaveURL(new RegExp(`#/projects/${project.path}$`));
      await expect(page.getByRole('heading', { level: 1, name: new RegExp(project.title) })).toBeVisible();
    }
    for (let step = projectRoutes.length - 1; step >= 0; step--) {
      const project = projectRoutes[step];
      await page.getByTestId('nav-prev').click();
      await expect(page).toHaveURL(new RegExp(`#/projects/${project.path}$`));
      await expect(page.getByRole('heading', { level: 1, name: new RegExp(project.title) })).toBeVisible();
    }
  });

  test('HALCON solves live flow, resets pitch, pauses, and respects reduced motion', async ({ page }, testInfo) => {
    await visit(page, 'projects/halcon');
    const demo = page.getByTestId('airfoil-flow');
    const canvas = demo.locator('canvas');
    await canvas.scrollIntoViewIfNeeded();
    const steps = async () => Number(await canvas.getAttribute('data-steps'));
    await expect.poll(steps).toBeGreaterThan(120);
    await demo.getByRole('button', { name: 'Pause flow' }).click();
    const pausedSteps = await steps();
    const pixels = await canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL());
    await page.evaluate(() => new Promise<void>((resolve) => { let frames = 0; const tick = () => ++frames === 8 ? resolve() : requestAnimationFrame(tick); requestAnimationFrame(tick); }));
    expect(await steps()).toBe(pausedSteps);
    await demo.getByRole('button', { name: 'Pressure' }).click();
    await expect(demo.getByRole('button', { name: 'Pressure' })).toHaveAttribute('aria-pressed', 'true');
    expect(await canvas.evaluate(element => (element as HTMLCanvasElement).toDataURL())).not.toBe(pixels);
    await demo.getByLabel('Streamlines').uncheck();
    const probe = demo.getByRole('button', { name: /Flow probe/ });
    const before = await probe.boundingBox();
    await probe.press('ArrowRight');
    expect((await probe.boundingBox())!.x).toBeGreaterThan(before!.x);
    expect(await steps()).toBe(pausedSteps);
    await demo.getByLabel('Streamlines').check();
    await demo.getByRole('button', { name: 'Speed' }).click();
    await demo.getByLabel('Airfoil angle').press('End');
    await expect(demo.locator('output').first()).toHaveText('15°');
    await expect.poll(steps).toBe(0);
    expect(await canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL())).not.toBe(pixels);
    await demo.getByRole('button', { name: 'Run flow' }).click();
    await expect.poll(steps).toBeGreaterThan(120);
    await expect(demo.getByRole('alert')).toHaveCount(0);
    await demo.getByRole('button', { name: 'Pause flow' }).click();
    await demo.screenshot({ path: testInfo.outputPath('live-cfd.png'), style: 'header { visibility: hidden; }' });
    await demo.getByRole('button', { name: 'Reset flow' }).click();
    await expect.poll(steps).toBe(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await canvas.scrollIntoViewIfNeeded();
    await expect(demo.getByRole('button', { name: 'Run flow' })).toBeVisible();
    const reducedSteps = await steps();
    await page.evaluate(() => new Promise<void>((resolve) => { let frames = 0; const tick = () => ++frames === 8 ? resolve() : requestAnimationFrame(tick); requestAnimationFrame(tick); }));
    expect(await steps()).toBe(reducedSteps);
    await demo.getByRole('button', { name: 'Run flow' }).click();
    await expect.poll(steps).toBeGreaterThan(reducedSteps);
  });

  test('shows all archive entries with project links and expandable details', async ({ page }) => {
    await visit(page, 'projects');
    const archive = page.getByRole('list', { name: 'Project archive' });
    await expect(archive.getByRole('article')).toHaveCount(projectRoutes.length);
    const emit = archive.getByRole('article').filter({ has: page.getByRole('heading', { name: /EMIT Lab/ }) });
    await expect(emit.getByRole('img', { name: /torch throwing sparks/ })).toBeVisible();
    await emit.getByText('Tools and key outcomes').click();
    await expect(emit.getByText(/296 offline tests/).last()).toBeVisible();
    await expect(emit.getByRole('link', { name: /Read case study/ })).toHaveAttribute('href', '#/projects/emit-lab');
  });

  test('leads with the strongest work and links to the existing project routes', async ({ page }) => {
    await visit(page, '');
    const featured = page.getByRole('region', { name: 'Featured projects' });
    await expect(featured.getByRole('heading', { level: 2 })).toHaveText(['Moon Miners', 'EMIT Lab', 'SPIRIT Buggy']);
    await expect(featured.getByRole('img')).toHaveCount(3);
    const hero = featured.getByRole('img', { name: /Moon Miners tracked excavation rover/ });
    await expect(hero).toHaveAttribute('fetchpriority', 'high');
    await expect(hero).toHaveCSS('opacity', '1');
    await expect(featured.getByRole('img', { name: /UR10e style arm and a Yaskawa style arm/ })).toBeVisible();
    await expect(featured.getByRole('img', { name: /Three SPIRIT buggies/ })).toBeVisible();
    await expect(featured.locator('svg animateTransform')).toHaveCount(0);
    await expect(featured.locator('dl dd')).toHaveText(['1.55', '296', '5 s']);
    for (const [name, slug] of [['Moon Miners', 'moon-miners'], ['EMIT Lab', 'emit-lab'], ['SPIRIT Buggy', 'spirit-buggy']]) {
      await expect(featured.getByRole('link', { name: `Read the ${name} case study` })).toHaveAttribute('href', `#/projects/${slug}`);
    }
    const selected = page.getByRole('region', { name: 'Selected work' });
    await expect(selected.getByRole('link')).toHaveCount(6);
    for (const [index, slug] of ['moon-ranger', 'rethink-the-rink', 'first-global-uae', 'skyryder', 'flight-simulator', 'halcon'].entries()) {
      await expect(selected.getByRole('link').nth(index)).toHaveAttribute('href', `#/projects/${slug}`);
    }
    await featured.getByRole('link', { name: 'Read the Moon Miners case study' }).click();
    await expect(page).toHaveURL(/#\/projects\/moon-miners$/);
    await expect(page.getByRole('heading', { level: 1, name: /CMU Moon Miners/ })).toBeVisible();
  });

  test('shows last year’s metal track with or without WebGL', async ({ page }) => {
    await visit(page, 'projects/moon-miners');
    const track = page.getByRole('region', { name: 'Rover track model' });
    await expect(track.getByText(/Simplified model of last year’s metal track/)).toBeVisible();
    await track.scrollIntoViewIfNeeded();
    await expect.poll(() => track.locator('.track-poster').evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    // Machines without a GPU keep the still image and never see controls that do nothing.
    await expect(track).not.toHaveAttribute('data-status', 'loading', { timeout: 15_000 });
    if (await track.getAttribute('data-status') === 'still') {
      await expect(track.getByRole('button')).toHaveCount(0);
      return;
    }
    const canvas = track.locator('canvas');
    const distance = async () => Number(await canvas.getAttribute('data-distance'));
    const before = await distance();
    await expect.poll(distance).toBeGreaterThan(before);
    await track.getByRole('button', { name: 'Pause track' }).click();
    await track.getByRole('button', { name: 'Take it apart' }).click();
    await expect(track).toHaveAttribute('data-apart', 'true');
    await track.getByRole('button', { name: 'Put it back together' }).click();
    await expect(track).toHaveAttribute('data-apart', 'false');
  });

  for (const [slug, name, run] of [
    ['', 'Rover drive base model', async (model) => {
      await model.getByRole('button', { name: 'Spin in place' }).click();
      await expect(model.getByRole('button', { name: 'Spin in place', pressed: true })).toBeVisible();
      await model.getByRole('button', { name: 'Take it apart' }).click();
      await expect(model.locator('.model-label[data-shown="true"]').filter({ hasText: 'Printed TPU link' })).toHaveCount(1);
      await model.getByRole('button', { name: 'Put it back together' }).click();
      await expect(model.getByRole('button', { name: 'Pause rover' })).toBeVisible();
    }],
    ['rethink-the-rink', 'AegisVest model', async (model) => {
      await model.getByRole('button', { name: 'Lattice' }).click();
      await model.getByRole('button', { name: 'Drop the puck' }).click();
      await expect(model.getByRole('slider')).toHaveCount(0);
      await expect(model.locator('output')).toHaveText(/Force moves outward/);
    }],
    ['spirit-buggy', 'Buggy model', async (model) => {
      await model.getByRole('slider', { name: 'Steer' }).fill('12');
      await expect(model.locator('output')).toHaveText(/12°/);
      await model.getByRole('button', { name: 'Peel the shell' }).click();
      await expect(model.getByRole('button', { name: 'Close the shell' })).toBeVisible();
    }],
    ['first-global-uae', 'Competition robot model', async (model) => {
      const before = await model.locator('output').textContent();
      await model.getByRole('slider', { name: 'Raise the lift' }).fill('100');
      await expect(model.locator('output')).not.toHaveText(before!);
      await model.getByRole('button', { name: 'Open the gate' }).click();
      await expect(model.getByRole('button', { name: 'Close the gate' })).toBeVisible();
    }],
    ['moon-ranger', 'Camera shroud comparison', async (model) => {
      await model.getByRole('slider', { name: 'Compare' }).fill('100');
      await expect(model.locator('output')).toHaveText('My revision');
      await model.getByRole('button', { name: 'Show camera views' }).click();
      await expect(model.getByRole('button', { name: 'Hide camera views' })).toBeVisible();
    }],
    ['emit-lab', 'Welding robot model', async (model) => {
      await expect(model.locator('output')).toHaveText(/Layer \d+ of 12, 20 mm\/s shown at 5X/);
      await model.getByRole('button', { name: 'Look closer' }).click();
      await expect(model.locator('.model-label[data-shown="true"]')).toHaveCount(0);
      await model.getByRole('button', { name: 'Show both robots' }).click();
      await model.getByRole('button', { name: 'Pause robots' }).click();
      await expect(model.getByRole('button', { name: 'Run robots' })).toBeVisible();
    }],
    ['flight-simulator', 'Flight demo', async (model, page) => {
      const before = await model.locator('output').textContent();
      await model.getByRole('group', { name: /Flight view/ }).focus();
      await page.keyboard.down('s');
      await expect(model.getByRole('button', { name: 'Pause' })).toBeVisible();
      await expect(model.locator('output')).not.toHaveText(before!);
      await page.keyboard.up('s');
      await model.getByRole('button', { name: 'Start over' }).click();
      await expect(model.getByRole('button', { name: 'Fly', exact: true })).toBeVisible();
      await expect(model.locator('output')).toHaveText(before!);
    }],
  ] as [string, string, (model: Locator, page: Page) => Promise<void>][]) {
    test(`shows the interactive model with or without WebGL: ${slug || 'home'}`, async ({ page }) => {
      await visit(page, slug && `projects/${slug}`);
      const model = page.getByRole('region', { name, exact: true });
      await model.scrollIntoViewIfNeeded();
      await expect.poll(() => model.locator('.model-poster').evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect(model).not.toHaveAttribute('data-status', 'loading', { timeout: 15_000 });
      if (await model.getAttribute('data-status') === 'still') {
        await expect(model.getByRole('button')).toHaveCount(0);
        await expect(model.getByRole('slider')).toHaveCount(0);
        return;
      }
      await run(model, page);
    });
  }

  test('traces recorded rover runs from the keyboard and respects reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await visit(page, 'projects/moon-miners');
    const chart = page.getByTestId('track-runs');
    await expect(chart.locator('.track-run')).toHaveCount(11);
    await expect(chart.locator('.track-run-line').first()).toHaveCSS('stroke-dasharray', 'none');
    const run = chart.getByRole('button', { name: /^Run 10,/ });
    await run.focus();
    await page.keyboard.press('Enter');
    await expect(run).toHaveAttribute('aria-pressed', 'true');
    await expect(chart.getByRole('img', { name: /Path of run 10/ })).toBeVisible();
    await expect(chart.getByText(/radius is less reliable/)).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(run).toHaveAttribute('aria-pressed', 'false');
  });

  test('groups both welding systems under EMIT and heating under SPIRIT', async ({ page }) => {
    await visit(page, 'projects/emit-lab');
    await expect(page.getByRole('heading', { name: 'UR10e / Human motion recreation' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Yaskawa / Welding experiment software' })).toBeVisible();
    await expect(page.getByRole('img', { name: /bright welding arc/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /Recorded traces/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /Software architecture diagram/ })).toBeVisible();
    await visit(page, 'projects/spirit-buggy');
    await expect(page.getByRole('heading', { name: /SRS \/ Heating box/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /Carbon fiber buggy shell/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /Heating box architecture diagram/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /SRS heating dashboard showing Zone 0/ })).toBeVisible();
  });

  test('shows the AegisVest prototype and explains the two design mechanisms', async ({ page }) => {
    await visit(page, 'projects/rethink-the-rink');
    await expect(page.getByRole('heading', { level: 1, name: /AegisVest/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /AegisVest prototype on a mannequin/ })).toBeVisible();
    const diagram = page.getByRole('group', { name: 'AegisVest heat and impact diagram' });
    await expect(diagram.getByRole('heading', { name: 'Motion powered airflow' })).toBeVisible();
    await expect(diagram.getByText('Warm exhaust')).toBeVisible();
    await expect(diagram.getByRole('heading', { name: 'Type 5 pentagonal lattice' })).toBeVisible();
    await expect(diagram.getByRole('img')).toHaveCount(2);
  });

  for (const [oldPath, destination] of [
    ['ur10e-welding', 'emit-lab'], ['yaskawa-welding', 'emit-lab'], ['srs-heating-control', 'spirit-buggy'],
  ]) {
    test(`preserves old link: ${oldPath}`, async ({ page }) => {
      await visit(page, `projects/${oldPath}`);
      await expect(page).toHaveURL(new RegExp(`#/projects/${destination}$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 1000 }]) {
    for (const path of ['', 'about', 'academics', 'resume', 'projects', ...projectRoutes.map((project) => `projects/${project.path}`)]) {
      test(`${path || 'home'} fits ${viewport.width}px and loads its images`, async ({ page }, testInfo) => {
        await page.setViewportSize(viewport);
        await visit(page, path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        for (const image of await page.locator('img:visible').all()) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        await page.evaluate(() => window.scrollTo(0, 0));
        if (path === 'projects/moon-miners') {
          await page.getByRole('region', { name: 'Field testing, pit work & competition' }).screenshot({ path: testInfo.outputPath('lunabotics-gallery.png'), style: 'header { visibility: hidden; }' });
        }
        await page.screenshot({ path: testInfo.outputPath(`${path.replaceAll('/', '-') || 'home'}.png`), fullPage: true, animations: 'disabled' });
        if (!path) await page.screenshot({ path: testInfo.outputPath('home-viewport.png'), animations: 'disabled' });
      });
    }
  }

  test('safely falls back from an unknown route', async ({ page }) => {
    await visit(page, 'does-not-exist');
    await expect(page).toHaveURL(/\/user\/viang\/$/);
    await expect(page.getByRole('heading', { name: /Vian Garg/ })).toBeVisible();
  });

  test('supports keyboard verification and restores focus after downloading the résumé', async ({ page }) => {
    await visit(page, 'resume');
    const pdf = await page.request.get('./vian-garg-resume.pdf');
    expect(pdf.ok()).toBe(true);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    const trigger = page.getByRole('button', { name: 'Download PDF' });
    await trigger.focus();
    await page.keyboard.press('Enter');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Quick human check' })).toBeVisible();
    const verify = dialog.getByRole('button', { name: /Press.*hold to verify/i });
    await verify.press('Space');
    await expect(dialog).toBeVisible();
    await verify.focus();
    const downloaded = page.waitForEvent('download');
    await page.keyboard.down('Space');
    const download = await downloaded;
    await page.keyboard.up('Space');
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
