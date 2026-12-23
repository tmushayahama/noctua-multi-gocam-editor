import { expect, test } from '@playwright/test'

test('the app loads', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Multi GO-CAM Editor')).toBeVisible()
  await expect(page.getByTestId('multi-gocam-editor')).toBeVisible()
})
