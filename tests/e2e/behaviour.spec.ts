import { expect, test } from "@playwright/test";

const theme = () => document.documentElement.dataset.theme;
const clipboard = () => navigator.clipboard.readText();

test("đổi nền sáng tối, nhớ cho lần sau, không chớp màu lúc mở lại", async ({ page }) => {
  await page.goto("/");
  expect(await page.evaluate(theme)).toBe("light");
  await page.getByRole("button", { name: "Tắt đèn phòng" }).click();
  await expect.poll(() => page.evaluate(theme)).toBe("dark");
  await expect(page.getByAltText("Đèn Đốt Tre ban đêm")).toBeVisible();
  await page.goto("/hoi-dap", { waitUntil: "commit" });
  await page.waitForSelector("body");
  expect(await page.evaluate(theme)).toBe("dark");
  await page.getByRole("button", { name: "Đổi sang nền sáng" }).click();
  await expect.poll(() => page.evaluate(theme)).toBe("light");
});

test("chưa chọn nền thì theo cài đặt của máy", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("/");
  expect(await page.evaluate(theme)).toBe("dark");
  await context.close();
});

test("đổi ngôn ngữ thì sang đúng trang tương ứng rồi quay lại được", async ({ page }) => {
  await page.goto("/bo-suu-tap/qua-valentine");
  await page.getByRole("link", { name: "Read in English" }).first().click();
  await expect(page).toHaveURL("/en/collections/valentine-gifts");
  await expect(page.locator("h1")).toHaveText("Valentine gifts");
  await page.locator("header").getByRole("link", { name: "Shop" }).click();
  await expect(page).toHaveURL("/en/products");
});

test("trang sản phẩm: chuyển ảnh, phát video, xem toàn màn hình", async ({ page }) => {
  await page.goto("/san-pham/binh-xoan");
  const stage = page
    .locator("main ul")
    .filter({ has: page.locator("button.cursor-zoom-in") })
    .first();
  await expect(stage).toBeVisible();
  // Chưa bấm phát thì chưa tải video
  await expect(page.locator("video")).toHaveCount(0);
  await page.getByRole("button", { name: /^Xem video/ }).click();
  await page.getByRole("button", { name: /^Phát video/ }).click();
  await expect.poll(() => page.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.2);
  await page.getByRole("button", { name: "Xem ảnh 1" }).click();
  await expect.poll(() => page.locator("video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await page.getByRole("button", { name: /^Phóng to ảnh/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Phóng to" }).click();
  await expect(dialog.getByRole("button", { name: "Thu nhỏ" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("2 / 2")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("nhắn mua: tin chép sẵn đúng món, đúng cỡ, đúng giá", async ({ page }) => {
  await page.goto("/san-pham/den-dot-tre");
  await page.getByRole("button", { name: /Lớn/ }).click();
  await page.locator("main").getByRole("button", { name: "Nhắn Zalo" }).first().click();
  await expect(page.getByRole("status")).toContainText("Đã chép tin nhắn");
  const text = await page.evaluate(clipboard);
  expect(text).toContain("Đèn Đốt Tre (DZ-01)");
  expect(text).toContain("429.000đ");
  expect(text).toContain("/san-pham/den-dot-tre");
});

test("lọc, tìm và gửi link đã lọc cho người khác", async ({ page }) => {
  await page.goto("/san-pham?nhom=den&xep=gia-tang");
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(4);
  await page.getByPlaceholder("Tìm theo tên, loại hoặc mã").fill("nấm");
  await expect(cards).toHaveCount(1);
  await expect(page).toHaveURL(/q=n%E1%BA%A5m/);
  await page.getByPlaceholder("Tìm theo tên, loại hoặc mã").fill("tủ lạnh");
  await expect(page.getByText("Chưa có món nào khớp")).toBeVisible();
});

test("món vừa xem hiện lại, xóa được", async ({ page }) => {
  await page.goto("/san-pham/binh-xoan");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("dozu:seen"))).toContain("binh-xoan");
  await page.goto("/san-pham/coc-luon-dung");
  const seen = page.getByRole("region", { name: "Bạn vừa xem" });
  await page.getByRole("heading", { name: "Món gần giống" }).scrollIntoViewIfNeeded();
  await expect(seen.getByRole("link")).toHaveCount(1);
  await expect(seen.getByRole("link")).toContainText("Bình Xoắn");
  await seen.getByRole("button", { name: "Xóa danh sách" }).click();
  await expect(seen).toBeHidden();
});

test("hỏi đáp mở từng câu, blog có mục lục và chép link", async ({ page }) => {
  await page.goto("/hoi-dap");
  await page.getByText("Đồ in 3D có bền không?").click();
  await expect(page.getByText("nhựa PLA mềm ra")).toBeVisible();
  await page.goto("/blog/van-lop-in-3d");
  await page.getByRole("navigation", { name: "Trong bài này" }).getByRole("link").nth(2).click();
  await expect(page).toHaveURL(/#/);
  await page.getByRole("button", { name: "Chép link bài này" }).click();
  await expect(page.getByRole("status")).toContainText("Đã chép link");
  expect(await page.evaluate(clipboard)).toMatch(/\/blog\/van-lop-in-3d$/);
});

test("chiếc bình được in dần theo tay cuộn", async ({ page }) => {
  await page.goto("/");
  const story = page.locator("section").filter({ has: page.locator("#lop-in") });
  // Đưa tiêu đề của đoạn lên đầu màn hình: máy in chưa bắt đầu hoặc mới đắp vài lớp
  await page.locator("#lop-in").evaluate((el) => el.scrollIntoView());
  await expect(story.getByText(/^Lớp \d{1,3} trên 1\.100$/)).toBeVisible();
  await story.getByText("Vân lớp ở lại").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 400);
  await expect(story.getByText("Lớp 1.100 trên 1.100")).toBeVisible();
  await story.getByRole("button", { name: "Vàng" }).click();
  await expect(story.getByRole("button", { name: "Vàng" })).toHaveAttribute("aria-pressed", "true");
});

test("bật giảm chuyển động thì không tải GSAP và mọi thứ hiện sẵn", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await page.waitForTimeout(2500);
  await expect(page.getByText("Lớp 1.100 trên 1.100")).toBeAttached();
  expect(
    await page
      .locator('[data-fx="print"]')
      .evaluateAll((els) => els.filter((e) => (e as HTMLElement).style.clipPath).length),
  ).toBe(0);
  await context.close();
});

test("menu điện thoại mở bằng bàn phím, có đủ mục", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: "Mở menu" }).press("Enter");
  const menu = page.getByRole("dialog");
  await expect(menu.getByRole("link", { name: "Hỏi đáp" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Read in English" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await context.close();
});

test("ô tìm nổi: phím tắt, gõ không dấu, chọn bằng mũi tên, Enter để mở", async ({ page }) => {
  await page.goto("/ve-dozu");
  await page.getByRole("button", { name: "Tìm sản phẩm" }).click();
  const popup = page.getByRole("dialog", { name: "Tìm sản phẩm" });
  const input = popup.getByRole("combobox");
  await expect(input).toBeFocused();
  // Chưa gõ thì có gợi ý sẵn, bấm từ gợi ý là tìm luôn
  await expect(popup.getByRole("option")).toHaveCount(4);
  await popup.getByRole("button", { name: "góc làm việc" }).click();
  await expect(input).toHaveValue("góc làm việc");
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();

  await page.keyboard.press("/");
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
  await input.fill("den nam");
  await expect(popup.getByRole("option").first()).toContainText("Đèn Nấm Lưới");
  await page.keyboard.press("ArrowDown");
  await expect(popup.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/san-pham/den-nam-luoi");
  await expect(popup).toBeHidden();

  // Không chọn dòng nào thì Enter mở trang danh sách
  await page.keyboard.press("Control+k");
  await input.fill("cốc");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/san-pham\?q=c%E1%BB%91c/);
  await expect(page.getByPlaceholder("Tìm theo tên, loại hoặc mã")).toHaveValue("cốc");
});

test("ô tìm không ra món thì mời nhắn tin kèm đúng từ đã gõ", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("/");
  const popup = page.getByRole("dialog", { name: "Tìm sản phẩm" });
  await popup.getByRole("combobox").fill("tủ lạnh");
  await expect(popup.getByText("Chưa có món nào khớp với")).toBeVisible();
  await popup.getByRole("button", { name: "Nhắn Zalo" }).click();
  await expect.poll(() => page.evaluate(clipboard)).toContain("tủ lạnh");
});

test("kéo dải đánh giá bằng chuột, kéo trên link không mở link", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const track = page.getByRole("region", { name: "Khách nói gì về Dozu" }).getByRole("list");
  await track.scrollIntoViewIfNeeded();
  const left = () => track.evaluate((el) => el.scrollLeft);
  const drag = async (x: number, y: number, dx: number) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx / 2, y, { steps: 6 });
    await page.mouse.move(x + dx, y, { steps: 6 });
    await page.mouse.up();
  };
  const link = track.getByRole("link").nth(1);
  await link.scrollIntoViewIfNeeded();
  const box = (await link.boundingBox())!;
  await drag(box.x + 20, box.y + 8, -400);
  await expect.poll(left).toBeGreaterThan(300);
  await expect(page).toHaveURL("/");
  await expect(track.getByText("Ví dụ", { exact: true }).first()).toBeAttached();
});

test("bộ lọc: ô vừa bấm đổi dấu ngay và bỏ hết được", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/san-pham");
  const side = page.getByRole("complementary", { name: "Bộ lọc" });
  await side.getByLabel("Đèn", { exact: true }).check();
  await side.getByLabel("Cốc", { exact: true }).check();
  await expect(page.locator("main article")).toHaveCount(6);
  await expect(page).toHaveURL(/nhom=den,coc-binh/);
  await page.getByRole("button", { name: "Bỏ hết" }).click();
  await expect(page.locator("main article")).toHaveCount(18);
});

test("trang chủ kết thúc bằng hỏi đáp, trang sản phẩm dẫn tới đổi trả", async ({ page }) => {
  await page.goto("/");
  const faq = page.getByRole("region", { name: "Hỏi trước khi mua" });
  await faq.getByText("Hàng bị lỗi hoặc vỡ thì sao?").click();
  await expect(faq.getByText("Dozu làm lại hoặc hoàn tiền, bạn chọn")).toBeVisible();
  await page.goto("/san-pham/den-dot-tre");
  await page.locator("main").getByRole("link", { name: "Đổi trả và bảo hành" }).click();
  await expect(page).toHaveURL("/chinh-sach/doi-tra");
});
