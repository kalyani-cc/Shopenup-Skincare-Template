import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Banner {
  id: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  description?: string;
  image?: string;
  backgroundImage?: string;
  buttonText?: string;
  buttonLink?: string;
  backgroundColor?: string;
  textColor?: string;
}

interface BannerCarouselProps {
  banners: Banner[];
  height?: string;
  className?: string;
}

const BannerCarousel: React.FC<BannerCarouselProps> = ({
  banners,
  height = 'h-[700px] lg:h-[600px]',
  className = '',
}) => {
  if (!banners || banners.length === 0) return null;

  const currentBanner = banners[0];

  return (
    <div className={`w-full ${height} ${className}`}>
      <div className="w-full mx-auto px-12 sm:px-14 md:px-24 lg:px-28 xl:px-32 2xl:px-36 py-12">
        <div className="flex flex-col lg:flex-row gap-4 h-full">
          {/* LEFT BIG HERO */}
          <div className="flex-1 bg-[#F8F5F2] rounded-2xl overflow-hidden relative flex flex-col h-128">
            <div className="grid grid-cols-1 md:grid-cols-2 items-center h-full">
              {/* Text */}
              <div className="p-8 md:p-12">
                <p className="text-sm tracking-widest text-gray-500 uppercase">
                  Lifestyle Collection
                </p>
                <h1 className="mt-2 text-4xl md:text-5xl font-extrabold text-gray-900">
                  WOMEN
                </h1>
                <p className="mt-4 text-xl font-semibold">
                  Sale up to <span className="text-[#CD8973]">10% OFF</span>
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  Get Free Shipping on orders over ₹999
                </p>
                <Link
                  href={'/products?category=pcat_fwlga9lbqrnmiyir7dx'}
                  className="inline-block mt-6 rounded-full bg-black text-white text-sm font-medium px-8 py-3 hover:bg-gray-800 transition"
                >
                  Shop Now
                </Link>
              </div>

              {/* Image */}
              <div className="relative w-full h-full md:h-full">
                <Image
                  src={'/assets/clothes/banner_corousal_1.png'}
                  alt="fashion banner"
                  fill
                  className="object-contain scale-150"
                  priority
                />
              </div>
            </div>

          </div>

          {/* RIGHT SIDE PROMOS */}
          <div className="flex flex-col gap-6 flex-1 h-128">
            {/* Promo 1 */}
            <div className="flex-1 bg-gray-200 rounded-2xl p-6 relative overflow-hidden flex flex-col">
              <p className="text-xs tracking-widest uppercase text-gray-500">New Arrivals</p>
              <h3 className="mt-2 text-xl font-bold">
                Summer Sale <br /> 20% Off
              </h3>
              <Link href="/products?category=pcat_9yqyq368kdmiyirr1g"  className="inline-flex items-center justify-center mt-6 w-fit rounded-full bg-black text-white text-sm font-medium px-8 py-3 hover:bg-gray-800 transition">
              Shop Now
              </Link>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 w-28 h-28">
                <Image
                  src="/assets/clothes/banner_corousal_2.png"
                  alt="promo"
                  fill
                  className="object-contain"
                />
              </div>
            </div>

            {/* Promo 2 */}
            <div className="flex-1 bg-[#EFEFEF] rounded-2xl p-6 relative overflow-hidden flex flex-col">
              <p className="text-xs tracking-widest uppercase text-gray-500">Men's Fashion</p>

              <h3 className="mt-2 text-xl font-bold">
                Style That <br /> Speaks
              </h3>

              <Link href="/products?category=pcat_zaeqghosrremiyiqq70" 
              className="inline-flex items-center justify-center mt-6 w-fit rounded-full bg-black text-white text-sm font-medium px-8 py-3 hover:bg-gray-800 transition">
                Shop Now 
              </Link>

              <div className="absolute right-4 top-1/2 -translate-y-1/2 w-32 h-24">
                <Image
                  src="/assets/clothes/banner_corousal_3.png"
                  alt="Men Fashion Promo"
                  fill
                  className="object-contain scale-150"
                />
              </div>
            </div>

          </div>
        </div>

        {/* EXTRA INFO BOXES */}
        <div className="mt-6 grid grid-cols-4 gap-2 w-full md:text-md lg:text-lg ">
          <div className="bg-gray-200 rounded-lg py-3 px-2 text-center h-28 justify-center flex flex-col">
            <p className="text-xs font-semibold md:text-lg">Fast Delivery</p>
            <p className="text-xs text-gray-600">Start from ₹99</p>
          </div>
          <div className="bg-gray-200 rounded-lg py-3 px-2 text-center justify-center flex flex-col">
            <p className="text-xs font-semibold md:text-lg">Money Guarantee</p>
            <p className="text-xs text-gray-600">7 Days Back</p>
          </div>
          <div className="bg-gray-200 rounded-lg py-3 px-2 text-center justify-center flex flex-col">
            <p className="text-xs font-semibold md:text-lg">High-Fashion</p>
            <p className="text-xs text-gray-600">Luxury in every detail</p>
          </div>
          <div className="bg-gray-200 rounded-lg py-3 px-2 text-center justify-center flex flex-col">
            <p className="text-xs font-semibold md:text-lg">Payment</p>
            <p className="text-xs text-gray-600">Secure system</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannerCarousel;
