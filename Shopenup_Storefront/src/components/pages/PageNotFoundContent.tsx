import Image from "next/image";
import Link from "next/link";

export default function PageNotFoundContent() {
  return (
    <>
      <section className="page-not-found-area"><div className="container"><div className="page-not-found"><Image src="/images/modal-product.webp" alt="Image" width={200} height={200} /><h3 className="title">Opps! You Lost</h3><h5 className="back-btn">Go to <Link href="/">Home</Link> Page</h5></div></div></section>
    </>
  );
}
