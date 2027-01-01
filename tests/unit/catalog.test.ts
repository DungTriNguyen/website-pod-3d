import { describe, expect, it } from "vitest";
import { getCategories, getProducts } from "@/data";
import { applyFilters, filterOptions, readFilters, writeFilters } from "@/domain/catalog";
import { getDict } from "@/i18n";

const finder = (locale: "vi" | "en") => (query: string) =>
  applyFilters(
    getProducts(locale),
    readFilters(new URLSearchParams(query)),
    getCategories(locale),
    getDict(locale).labels,
  ).map((p) => p.slug);
const find = finder("vi");
const findEn = finder("en");

describe("tìm và lọc", () => {
  it("tìm không dấu", () => expect(find("q=den nam")[0]).toBe("den-nam-luoi"));
  it("gõ có dấu thì phân biệt đèn với đen", () => {
    expect(find("q=đèn")).toHaveLength(4);
    expect(find("q=đèn").every((s) => s.startsWith("den-"))).toBe(true);
    expect(find("q=den").length).toBeGreaterThan(4);
  });
  it("tìm theo mã, có hoặc không có gạch nối", () => {
    expect(find("q=DZ-09")).toEqual(["gia-dien-thoai-cun"]);
    expect(find("q=dz09")).toEqual(["gia-dien-thoai-cun"]);
  });
  it("gõ sai một ký tự vẫn ra", () => expect(find("q=khung lomg")).toContain("khung-long-mini"));
  it("tìm theo từ khách hay gõ", () => expect(find("q=lọ hoa")).toContain("binh-xoan"));
  it("tìm bằng tiếng Anh ở bản tiếng Anh", () => {
    expect(findEn("q=mushroom")).toContain("den-nam-luoi");
    expect(findEn("q=vase")).toContain("binh-xoan");
  });
  it("tìm theo cách làm", () => expect(find("q=in 3d").length).toBeGreaterThan(5));
  it("không có thì trả về rỗng", () => expect(find("q=tủ lạnh")).toEqual([]));
  it("cùng nhóm là hoặc, khác nhóm là và", () => {
    expect(find("nhom=den,coc-binh&gia=100-250").sort()).toEqual(["coc-doi-rung-cay", "coc-luon-dung"]);
  });
  it("đường link lọc cho cùng kết quả ở hai ngôn ngữ", () => {
    for (const q of ["nhom=den", "dip=tan-gia&gia=tren-250", "mau=trang&xep=gia-tang"])
      expect(findEn(q)).toEqual(find(q));
  });
  it("bỏ qua giá trị lạ trên đường link", () => {
    expect(find("gia=linh-tinh,constructor&xep=toString").length).toBe(getProducts("vi").length);
  });
  it("xếp theo giá thấp nhất của mỗi món", () => expect(find("xep=gia-tang")[0]).toBe("moc-khoa-rong-khop"));
  it("đọc rồi ghi lại đường link không đổi", () => {
    const link = "q=%C4%91%C3%A8n&nhom=den&mau=trang,vang&xep=gia-giam";
    expect(writeFilters(readFilters(new URLSearchParams(link)))).toBe(link);
  });
  it("mọi lựa chọn hiện trong bộ lọc đều có sản phẩm", () => {
    for (const g of filterOptions(getProducts("vi"), getCategories("vi"), getDict("vi").labels))
      for (const o of g.options) expect(find(`${g.key}=${o.value}`).length, `${g.key}=${o.value}`).toBeGreaterThan(0);
  });
});
