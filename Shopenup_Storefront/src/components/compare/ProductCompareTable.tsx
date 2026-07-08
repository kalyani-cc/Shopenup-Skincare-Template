import Link from "next/link";
import Image from "next/image";
import type { CompareProduct } from "@/data/compare-products";

type ProductCompareTableProps = {
  products: CompareProduct[];
};

type CompareRow = {
  label: string;
  className?: string;
  values: (product: CompareProduct) => React.ReactNode;
};

const rows: CompareRow[] = [
  {
    label: "Price",
    className: "price",
    values: (product) => product.price,
  },
  {
    label: "Sku",
    className: "product-sku",
    values: (product) => product.sku,
  },
  {
    label: "Description",
    className: "product-desc",
    values: (product) => product.description,
  },
  {
    label: "Availability",
    values: (product) => (
      <span className="product-stock">{product.availability}</span>
    ),
  },
  {
    label: "Weight",
    className: "product-weight",
    values: (product) => product.weight,
  },
  {
    label: "Dimensions",
    className: "product-dimensions",
    values: (product) => product.dimensions,
  },
];

export default function ProductCompareTable({
  products,
}: ProductCompareTableProps) {
  return (
    <section className="section-space">
      <div className="container">
        <div className="shopping-compare-form table-responsive">
          <table className="table">
            <tbody>
              <tr>
                <th className="fz-13">Product Info</th>
                {products.map((product) => (
                  <td key={product.id}>
                    <div className="product-remove">
                      <a href="#">
                        <i className="fa fa-times" />
                        Remove
                      </a>
                    </div>
                    <div className="product-thumb">
                      <Link href={`/${product.slug}`}>
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={200}
                          height={200}
                        />
                      </Link>
                    </div>
                    <div className="product-name">
                      <h4 className="title">
                        <Link href={`/${product.slug}`}>{product.name}</Link>
                      </h4>
                    </div>
                    <Link href="/product-cart" className="btn-cart">
                      Add to cart
                    </Link>
                  </td>
                ))}
              </tr>

              {rows.map((row) => (
                <tr key={row.label}>
                  <th>{row.label}</th>
                  {products.map((product) => (
                    <td key={product.id} className={row.className}>
                      {row.values(product)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
