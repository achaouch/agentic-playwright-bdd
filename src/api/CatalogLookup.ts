import { STOREFRONT_DEFAULT_FILTERS } from '@data/static/catalog';
import type { ProductQuery } from './clients/ProductsClient';
import type { CategoryNode, Product } from './schemas';
import type { ToolshopApi } from './ToolshopApi';

/**
 * Read-only queries over the catalog API, used as the test oracle.
 *
 * The public demo catalog is shared and mutable (visitors create and rename products),
 * so scenarios never hard-code product lists: they ask the API what the UI should show.
 */
export class CatalogLookup {
  constructor(private readonly api: ToolshopApi) {}

  /** Products of one catalog page, as the API returns them for the given query. */
  async page(query: ProductQuery = {}): Promise<Product[]> {
    return (await (await this.api.products.list(query)).data(200)).data;
  }

  /**
   * Names of the products the storefront grid should show for the given query, in order:
   * the storefront's default filters (price slider, no rentals) are applied as well.
   */
  async storefrontNames(query: ProductQuery = {}): Promise<string[]> {
    const products = await this.page({ ...STOREFRONT_DEFAULT_FILTERS, ...query });
    return products.map((product) => product.name);
  }

  /** Names of the first page of search results, in API order. */
  async searchNames(text: string): Promise<string[]> {
    const results = await (await this.api.products.search(text)).data(200);
    return results.data.map((product) => product.name);
  }

  /**
   * The first `count` products a customer can simply buy: in stock, not a rental,
   * not a location offer. Taken from the first catalog pages, in a stable order.
   * @throws when the catalog does not hold enough purchasable products.
   */
  async purchasableProducts(count: number): Promise<Product[]> {
    const found: Product[] = [];
    for (let page = 1; found.length < count && page <= 3; page++) {
      const products = await this.page({ page, sort: 'name,asc' });
      found.push(...products.filter((p) => p.in_stock && !p.is_rental && !p.is_location_offer));
    }
    if (found.length < count) {
      throw new Error(`Catalog holds only ${String(found.length)} purchasable products`);
    }
    return found.slice(0, count);
  }

  /**
   * A product that is out of stock (not a rental, not a location offer), from the first
   * catalog pages. @throws when the catalog currently has none.
   */
  async outOfStockProduct(): Promise<Product> {
    for (let page = 1; page <= 3; page++) {
      const products = await this.page({ page, sort: 'name,asc' });
      const found = products.find((p) => !p.in_stock && !p.is_rental && !p.is_location_offer);
      if (found !== undefined) return found;
    }
    throw new Error('Catalog holds no out-of-stock product on its first pages');
  }

  /** The first product a customer can simply buy (see {@link purchasableProducts}). */
  async purchasableProduct(): Promise<Product> {
    const [product] = await this.purchasableProducts(1);
    if (product === undefined) throw new Error('Catalog holds no purchasable product');
    return product;
  }

  /** Id of the category with the given name, at any depth of the tree. */
  async categoryId(name: string): Promise<string> {
    const tree = await (await this.api.catalog.categoryTree()).data(200);
    const flatten = (nodes: CategoryNode[]): CategoryNode[] =>
      nodes.flatMap((node) => [node, ...flatten(node.sub_categories)]);
    const category = flatten(tree).find((node) => node.name === name);
    if (!category) throw new Error(`Unknown category "${name}"`);
    return category.id;
  }

  /** Id of the brand with the given name. */
  async brandId(name: string): Promise<string> {
    const brand = (await (await this.api.catalog.brands()).data(200)).find((b) => b.name === name);
    if (!brand) throw new Error(`Unknown brand "${name}"`);
    return brand.id;
  }
}
