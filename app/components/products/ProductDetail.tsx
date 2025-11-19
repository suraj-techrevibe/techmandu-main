// // import { ArrowPathIcon, CheckIcon } from '@heroicons/react/24/outline';
// // import {
// //   FetcherWithComponents,
// //   useNavigate,
// //   useOutletContext,
// // } from '@remix-run/react';
// // import { Facebook, Instagram, Linkedin } from 'lucide-react';
// // import { useEffect, useMemo, useState } from 'react';
// // import { CartLoaderData } from '~/routes/api.active-order';
// // import { Button } from '../Button';
// // import { QuantityAdjuster } from '../cart/QuantityAdjuster';
// // import PriceWithDiscount from './PriceWithDiscount';
// // import { DynamicPrice } from './DynamicPrice';

// // interface Variant {
// //   id: string;
// //   name: string;
// //   priceWithTax: number;
// //   sku: string;
// //   currencyCode: string;
// //   stockLevel: string;
// // }

// // interface ProductDetailProps {
// //   name: string;
// //   discountPercent?: number;
// //   description: string;
// //   images: string[];
// //   variants: Variant[];
// //   collections: string[];
// //   facetValues: string[];
// // }

// // const ProductDetail = ({
// //   name,
// //   discountPercent,
// //   description,
// //   images,
// //   variants,
// //   collections,
// //   facetValues,
// // }: ProductDetailProps) => {
// //   const [selectedImage, setSelectedImage] = useState(0);
// //   const [selectedVariantId, setSelectedVariantId] = useState(
// //     variants[0]?.id || '',
// //   );
// //   const [shouldRedirect, setShouldRedirect] = useState(false);
// //   const navigate = useNavigate();
// //   // Get selected variant
// //   const selectedVariant =
// //     variants.find((v) => v.id === selectedVariantId) || variants[0];

// //   // Calculate prices based on selected variant
// //   const currencyCode = selectedVariant?.currencyCode;
// //   const originalPrice = selectedVariant?.priceWithTax || 58.46;
// //   let discountedPrice = originalPrice;
// //   if (discountPercent)
// //     discountedPrice = originalPrice * (1 - discountPercent / 100);

// //   // Get current page URL for sharing
// //   const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
// //   const shareText = `Check out this amazing product: ${name}`;

// //   const handleSocialShare = (platform: string) => {
// //     let url = '';

// //     switch (platform) {
// //       case 'Facebook':
// //         url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
// //           shareUrl,
// //         )}&quote=This%20Product%20is%20amazing!`;
// //         break;
// //       case 'Instagram':
// //         navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
// //         alert('Link copied to clipboard! You can now paste it on Instagram.');
// //         return;
// //       case 'LinkedIn':
// //         url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
// //           shareUrl,
// //         )}&quote=This%20Product%20is%20amazing!`;
// //         break;
// //       default:
// //         return;
// //     }

// //     if (url) {
// //       window.open(url, '_blank', 'width=600,height=400');
// //     }
// //   };

// //   const { activeOrderFetcher } = useOutletContext<{
// //     activeOrderFetcher: FetcherWithComponents<
// //       CartLoaderData & { shouldRedirect: boolean }
// //     >;
// //   }>();
// //   const { activeOrder } = activeOrderFetcher.data ?? {};

// //   const currentProductVariantLineId = useMemo(() => {
// //     const lineVariant = activeOrder?.lines?.find(
// //       (line) => line.productVariant.id === selectedVariantId,
// //     );

// //     return lineVariant?.id;
// //   }, [activeOrder?.lines, selectedVariantId]);

// //   // Find order line for current variant
// //   const orderLine = activeOrder?.lines.find(
// //     (l) => l.productVariant.id === selectedVariantId,
// //   );
// //   const qtyInCart = orderLine?.quantity ?? 0;

// //   const handleAddToCartAndCheckout = async (variantId: string) => {
// //     activeOrderFetcher.submit(
// //       {
// //         action: 'addItemToOrderAndCheckout',
// //         variantId: variantId,
// //       },
// //       {
// //         method: 'post',
// //         action: '/api/active-order',
// //       },
// //     );
// //   };

// //   useEffect(() => {
// //     if (activeOrderFetcher.data?.shouldRedirect) {
// //       window.location.href = '/checkout';
// //     }
// //   }, [activeOrderFetcher.data]);

// //   const socialIcons = [
// //     { name: 'Facebook', icon: <Facebook />, color: 'bg-blue-600' },
// //     { name: 'Instagram', icon: <Instagram />, color: 'bg-pink-500' },
// //     { name: 'LinkedIn', icon: <Linkedin />, color: 'bg-blue-700' },
// //   ];

// //   return (
// //     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
// //       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
// //         {/* Left Side - Images */}
// //         <div className="flex flex-col-reverse sm:flex-row gap-4">
// //           {/* Thumbnail Images */}
// //           <div className="flex sm:flex-col gap-2 overflow-auto">
// //             {images.map((image, index) => (
// //               <button
// //                 key={index}
// //                 onClick={() => setSelectedImage(index)}
// //                 className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 border-2 rounded-lg overflow-hidden ${
// //                   selectedImage === index ? 'border-primary' : 'border-gray-200'
// //                 }`}
// //               >
// //                 <img
// //                   src={image}
// //                   alt={`${name} view ${index + 1}`}
// //                   className="w-full h-full object-cover"
// //                 />
// //               </button>
// //             ))}
// //           </div>

// //           {/* Main Image */}
// //           <div className="flex-1 rounded-lg overflow-hidden">
// //             <img
// //               src={images[selectedImage] || images[0]}
// //               alt={name}
// //               className="w-full h-96 sm:h-[500px] object-cover"
// //             />
// //           </div>
// //         </div>

// //         {/* Right Side - Product Info */}
// //         <div className="space-y-6">
// //           {/* Discount Badge */}
// //           {discountPercent && discountPercent > 0 && (
// //             <div className="inline-block bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">
// //               {discountPercent}% OFF
// //             </div>
// //           )}

// //           {/* Price */}
// //           <div className="flex items-center gap-3">
// //             <span className="text-3xl font-bold text-gray-900">
// //               {/* TODO : Need to Use price with Discount once discount is calculated in backend */}
// //               {/* <PriceWithDiscount
// //                                 priceWithTax={selectedVariant?.priceWithTax}
// //                                 currencyCode={selectedVariant?.currencyCode}
// //                                 // customPrices={selectedVariant?.}
// //                                 discountPrice={
// //                                     selectedVariant?.prices[0]?.customFields
// //                                         ?.discountPrice ?? undefined
// //                                 }
// //                                 discountPercentage={
// //                                     selectedVariant?.prices[0]?.customFields
// //                                         ?.discountPercentage ?? undefined
// //                                 }
// //                             /> */}
// //               <DynamicPrice priceWithTax={selectedVariant.priceWithTax} />
// //             </span>
// //             {discountPercent && discountPercent > 0 && (
// //               <>
// //                 <span className="text-lg text-gray-500 line-through">
// //                   ${originalPrice.toFixed(2)}
// //                 </span>
// //                 <span className="text-green-600 font-medium">
// //                   ({discountPercent}% off)
// //                 </span>
// //               </>
// //             )}
// //           </div>

// //           {/* Product Name */}
// //           <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
// //             {name}
// //           </h1>

// //           {/* Description */}
// //           <div
// //             className="text-gray-600 leading-relaxed"
// //             dangerouslySetInnerHTML={{
// //               __html: description,
// //             }}
// //           />

// //           {/* Stock Status */}
// //           <div className="text-sm">
// //             <span
// //               className={`font-medium ${
// //                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
// //                   ? 'text-red-600'
// //                   : selectedVariant?.stockLevel === 'LOW_STOCK'
// //                   ? 'text-orange-600'
// //                   : 'text-green-600'
// //               }`}
// //             >
// //               {selectedVariant?.stockLevel === 'OUT_OF_STOCK'
// //                 ? 'Out of Stock'
// //                 : selectedVariant?.stockLevel === 'LOW_STOCK'
// //                 ? 'Low Stock'
// //                 : 'In Stock'}
// //             </span>
// //           </div>

// //           {/* Share Items */}
// //           <div className="border-t border-b border-gray-200 py-4">
// //             <div className="flex items-center gap-3">
// //               <span className="text-sm font-medium text-gray-700">
// //                 Share item:
// //               </span>
// //               <div className="flex gap-2">
// //                 {socialIcons.map((social) => (
// //                   <button
// //                     key={social.name}
// //                     onClick={() => handleSocialShare(social.name)}
// //                     className={`w-12 h-12 rounded-2xl ${social.color} text-white flex items-center justify-center shadow-sm hover:shadow-md transform hover:scale-105 transition-all duration-200 border border-white/10`}
// //                     title={`Share on ${social.name}`}
// //                   >
// //                     <span className="w-6 h-6">{social.icon}</span>
// //                   </button>
// //                 ))}
// //               </div>
// //             </div>
// //           </div>

// //           {/* Cart Controls */}
// //           <activeOrderFetcher.Form
// //             method="post"
// //             action="/api/active-order"
// //             className="space-y-6"
// //           >
// //             <input type="hidden" name="action" value="addItemToOrder" />

// //             {/* Variant Selection */}
// //             {variants.length > 1 ? (
// //               <div className="space-y-3">
// //                 <label
// //                   htmlFor="productVariant"
// //                   className="block text-sm font-semibold text-gray-800"
// //                 >
// //                   Select Variant
// //                 </label>
// //                 <select
// //                   className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors shadow-sm hover:border-gray-400"
// //                   id="productVariant"
// //                   value={selectedVariantId}
// //                   name="variantId"
// //                   onChange={(e) => {
// //                     setSelectedVariantId(e.target.value);
// //                   }}
// //                 >
// //                   {variants.map((variant) => (
// //                     <option key={variant.id} value={variant.id}>
// //                       {variant.name}
// //                     </option>
// //                   ))}
// //                 </select>
// //               </div>
// //             ) : (
// //               <input type="hidden" name="variantId" value={selectedVariantId} />
// //             )}

// //             {/* Quantity Adjuster */}
// //             {currentProductVariantLineId && (
// //               <div className="flex justify-center">
// //                 <div className="inline-flex items-center bg-gray-50 rounded-lg p-1 border border-gray-200">
// //                   <span className="text-sm font-medium text-gray-600 px-3 py-2">
// //                     Quantity:
// //                   </span>
// //                   <QuantityAdjuster
// //                     lineId={currentProductVariantLineId}
// //                     quantity={qtyInCart}
// //                   />
// //                 </div>
// //               </div>
// //             )}

// //             {/* Add to Cart Button */}
// //             <Button
// //               type="submit"
// //               className={`w-full py-4 px-6 text-base font-semibold rounded-lg transition-all duration-200 shadow-sm ${
// //                 activeOrderFetcher.state !== 'idle' ||
// //                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
// //                   ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
// //                   : qtyInCart > 0
// //                   ? 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
// //                   : 'bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg'
// //               }`}
// //               disabled={
// //                 activeOrderFetcher.state !== 'idle' ||
// //                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
// //               }
// //             >
// //               {qtyInCart ? (
// //                 <span className="flex items-center justify-center gap-2">
// //                   <CheckIcon className="w-5 h-5" />
// //                   <span>{qtyInCart} in cart</span>
// //                 </span>
// //               ) : activeOrderFetcher.state === 'submitting' ? (
// //                 <span className="flex items-center justify-center gap-3">
// //                   <span>Adding to cart</span>
// //                   <ArrowPathIcon className="w-5 h-5 animate-spin" />
// //                 </span>
// //               ) : selectedVariant?.stockLevel === 'OUT_OF_STOCK' ? (
// //                 'Out of Stock'
// //               ) : (
// //                 'Add to Cart'
// //               )}
// //             </Button>
// //             <Button
// //               type="button"
// //               className={`w-full py-4 px-6 text-base font-semibold rounded-lg transition-all duration-200 shadow-sm ${
// //                 activeOrderFetcher.state !== 'idle' ||
// //                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
// //                   ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
// //                   : 'bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg'
// //               }`}
// //               onClick={() => handleAddToCartAndCheckout(selectedVariantId)}
// //             >
// //               Order Now
// //             </Button>
// //           </activeOrderFetcher.Form>

// //           {/* Product Details */}
// //           <div className="space-y-3 pt-4">
// //             {collections.length > 0 && (
// //               <div>
// //                 <span className="font-medium text-gray-700">Category: </span>
// //                 <span className="text-gray-600">{collections.join(', ')}</span>
// //               </div>
// //             )}
// //             {facetValues.length > 0 && (
// //               <div>
// //                 <span className="font-medium text-gray-700">Tags: </span>
// //                 <span className="text-gray-600">{facetValues.join(', ')}</span>
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default ProductDetail;

// import { ArrowPathIcon, CheckIcon } from '@heroicons/react/24/outline';
// import {
//   FetcherWithComponents,
//   useNavigate,
//   useOutletContext,
// } from '@remix-run/react';
// import { Facebook, Instagram, Linkedin } from 'lucide-react';
// import { useEffect, useMemo, useState } from 'react';
// import { CartLoaderData } from '~/routes/api.active-order';
// import { Button } from '../Button';
// import { QuantityAdjuster } from '../cart/QuantityAdjuster';
// import PriceWithDiscount from './PriceWithDiscount';
// import { DynamicPrice } from './DynamicPrice';

// interface VariantPrice {
//   customFields?: {
//     discountPrice?: number | null;
//     discountPercentage?: number | null;
//   } | null;
// }

// interface Variant {
//   id: string;
//   name: string;
//   priceWithTax: number;
//   sku: string;
//   currencyCode: string;
//   stockLevel: string;
//   prices?: VariantPrice[];
// }

// interface ProductDetailProps {
//   name: string;
//   discountPercent?: number;
//   description: string;
//   images: string[];
//   variants: Variant[];
//   collections: string[];
//   facetValues: string[];
// }

// const ProductDetail = ({
//   name,
//   discountPercent,
//   description,
//   images,
//   variants,
//   collections,
//   facetValues,
// }: ProductDetailProps) => {
//   const [selectedImage, setSelectedImage] = useState(0);
//   const [selectedVariantId, setSelectedVariantId] = useState(
//     variants[0]?.id || '',
//   );
//   const [shouldRedirect, setShouldRedirect] = useState(false);
//   const navigate = useNavigate();
//   // Get selected variant
//   const selectedVariant =
//     variants.find((v) => v.id === selectedVariantId) || variants[0];

//   // Calculate prices based on selected variant
//   const currencyCode = selectedVariant?.currencyCode;
//   const originalPrice = selectedVariant?.priceWithTax || 58.46;
//   let discountedPrice = originalPrice;
//   if (discountPercent)
//     discountedPrice = originalPrice * (1 - discountPercent / 100);

//   // Get current page URL for sharing
//   const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
//   const shareText = `Check out this amazing product: ${name}`;

//   const handleSocialShare = (platform: string) => {
//     let url = '';

//     switch (platform) {
//       case 'Facebook':
//         url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
//           shareUrl,
//         )}&quote=This%20Product%20is%20amazing!`;
//         break;
//       case 'Instagram':
//         navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
//         alert('Link copied to clipboard! You can now paste it on Instagram.');
//         return;
//       case 'LinkedIn':
//         url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
//           shareUrl,
//         )}&quote=This%20Product%20is%20amazing!`;
//         break;
//       default:
//         return;
//     }

//     if (url) {
//       window.open(url, '_blank', 'width=600,height=400');
//     }
//   };

//   const { activeOrderFetcher } = useOutletContext<{
//     activeOrderFetcher: FetcherWithComponents<
//       CartLoaderData & { shouldRedirect: boolean }
//     >;
//   }>();
//   const { activeOrder } = activeOrderFetcher.data ?? {};

//   const currentProductVariantLineId = useMemo(() => {
//     const lineVariant = activeOrder?.lines?.find(
//       (line) => line.productVariant.id === selectedVariantId,
//     );

//     return lineVariant?.id;
//   }, [activeOrder?.lines, selectedVariantId]);

//   // Find order line for current variant
//   const orderLine = activeOrder?.lines.find(
//     (l) => l.productVariant.id === selectedVariantId,
//   );
//   const qtyInCart = orderLine?.quantity ?? 0;

//   const handleAddToCartAndCheckout = async (variantId: string) => {
//     activeOrderFetcher.submit(
//       {
//         action: 'addItemToOrderAndCheckout',
//         variantId: variantId,
//       },
//       {
//         method: 'post',
//         action: '/api/active-order',
//       },
//     );
//   };

//   useEffect(() => {
//     if (activeOrderFetcher.data?.shouldRedirect) {
//       window.location.href = '/checkout';
//     }
//   }, [activeOrderFetcher.data]);

//   const socialIcons = [
//     { name: 'Facebook', icon: <Facebook />, color: 'bg-blue-600' },
//     { name: 'Instagram', icon: <Instagram />, color: 'bg-pink-500' },
//     { name: 'LinkedIn', icon: <Linkedin />, color: 'bg-blue-700' },
//   ];

//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
//         {/* Left Side - Images */}
//         <div className="flex flex-col-reverse sm:flex-row gap-4">
//           {/* Thumbnail Images */}
//           <div className="flex sm:flex-col gap-2 overflow-auto">
//             {images.map((image, index) => (
//               <button
//                 key={index}
//                 onClick={() => setSelectedImage(index)}
//                 className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 border-2 rounded-lg overflow-hidden ${
//                   selectedImage === index ? 'border-primary' : 'border-gray-200'
//                 }`}
//               >
//                 <img
//                   src={image}
//                   alt={`${name} view ${index + 1}`}
//                   className="w-full h-full object-cover"
//                 />
//               </button>
//             ))}
//           </div>

//           {/* Main Image */}
//           <div className="flex-1 rounded-lg overflow-hidden">
//             <img
//               src={images[selectedImage] || images[0]}
//               alt={name}
//               className="w-full h-96 sm:h-[500px] object-cover"
//             />
//           </div>
//         </div>

//         {/* Right Side - Product Info */}
//         <div className="space-y-6">
//           {/* Discount Badge */}
//           {discountPercent && discountPercent > 0 && (
//             <div className="inline-block bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">
//               {discountPercent}% OFF
//             </div>
//           )}

//           {/* Price */}
//           <div className="flex items-center gap-3">
//             <PriceWithDiscount
//               priceWithTax={selectedVariant.priceWithTax}
//               currencyCode={selectedVariant.currencyCode}
//               discountPrice={
//                 selectedVariant?.prices?.[0]?.customFields?.discountPrice ??
//                 undefined
//               }
//               discountPercentage={
//                 selectedVariant?.prices?.[0]?.customFields
//                   ?.discountPercentage ?? 0
//               }
//             />
//           </div>

//           {/* Product Name */}
//           <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
//             {name}
//           </h1>

//           {/* Description */}
//           <div
//             className="text-gray-600 leading-relaxed"
//             dangerouslySetInnerHTML={{
//               __html: description,
//             }}
//           />

//           {/* Stock Status */}
//           <div className="text-sm">
//             <span
//               className={`font-medium ${
//                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
//                   ? 'text-red-600'
//                   : selectedVariant?.stockLevel === 'LOW_STOCK'
//                   ? 'text-orange-600'
//                   : 'text-green-600'
//               }`}
//             >
//               {selectedVariant?.stockLevel === 'OUT_OF_STOCK'
//                 ? 'Out of Stock'
//                 : selectedVariant?.stockLevel === 'LOW_STOCK'
//                 ? 'Low Stock'
//                 : 'In Stock'}
//             </span>
//           </div>

//           {/* Share Items */}
//           <div className="border-t border-b border-gray-200 py-4">
//             <div className="flex items-center gap-3">
//               <span className="text-sm font-medium text-gray-700">
//                 Share item:
//               </span>
//               <div className="flex gap-2">
//                 {socialIcons.map((social) => (
//                   <button
//                     key={social.name}
//                     onClick={() => handleSocialShare(social.name)}
//                     className={`w-12 h-12 rounded-2xl ${social.color} text-white flex items-center justify-center shadow-sm hover:shadow-md transform hover:scale-105 transition-all duration-200 border border-white/10`}
//                     title={`Share on ${social.name}`}
//                   >
//                     <span className="w-6 h-6">{social.icon}</span>
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </div>

//           {/* Cart Controls */}
//           <activeOrderFetcher.Form
//             method="post"
//             action="/api/active-order"
//             className="space-y-6"
//           >
//             <input type="hidden" name="action" value="addItemToOrder" />

//             {/* Variant Selection */}
//             {variants.length > 1 ? (
//               <div className="space-y-3">
//                 <label
//                   htmlFor="productVariant"
//                   className="block text-sm font-semibold text-gray-800"
//                 >
//                   Select Variant
//                 </label>
//                 <select
//                   className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors shadow-sm hover:border-gray-400"
//                   id="productVariant"
//                   value={selectedVariantId}
//                   name="variantId"
//                   onChange={(e) => {
//                     setSelectedVariantId(e.target.value);
//                   }}
//                 >
//                   {variants.map((variant) => (
//                     <option key={variant.id} value={variant.id}>
//                       {variant.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             ) : (
//               <input type="hidden" name="variantId" value={selectedVariantId} />
//             )}

//             {/* Quantity Adjuster */}
//             {currentProductVariantLineId && (
//               <div className="flex justify-center">
//                 <div className="inline-flex items-center bg-gray-50 rounded-lg p-1 border border-gray-200">
//                   <span className="text-sm font-medium text-gray-600 px-3 py-2">
//                     Quantity:
//                   </span>
//                   <QuantityAdjuster
//                     lineId={currentProductVariantLineId}
//                     quantity={qtyInCart}
//                   />
//                 </div>
//               </div>
//             )}

//             {/* Add to Cart Button */}
//             <Button
//               type="submit"
//               className={`w-full py-4 px-6 text-base font-semibold rounded-lg transition-all duration-200 shadow-sm ${
//                 activeOrderFetcher.state !== 'idle' ||
//                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
//                   ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
//                   : qtyInCart > 0
//                   ? 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
//                   : 'bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg'
//               }`}
//               disabled={
//                 activeOrderFetcher.state !== 'idle' ||
//                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
//               }
//             >
//               {qtyInCart ? (
//                 <span className="flex items-center justify-center gap-2">
//                   <CheckIcon className="w-5 h-5" />
//                   <span>{qtyInCart} in cart</span>
//                 </span>
//               ) : activeOrderFetcher.state === 'submitting' ? (
//                 <span className="flex items-center justify-center gap-3">
//                   <span>Adding to cart</span>
//                   <ArrowPathIcon className="w-5 h-5 animate-spin" />
//                 </span>
//               ) : selectedVariant?.stockLevel === 'OUT_OF_STOCK' ? (
//                 'Out of Stock'
//               ) : (
//                 'Add to Cart'
//               )}
//             </Button>
//             <Button
//               type="button"
//               className={`w-full py-4 px-6 text-base font-semibold rounded-lg transition-all duration-200 shadow-sm ${
//                 activeOrderFetcher.state !== 'idle' ||
//                 selectedVariant?.stockLevel === 'OUT_OF_STOCK'
//                   ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
//                   : 'bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg'
//               }`}
//               onClick={() => handleAddToCartAndCheckout(selectedVariantId)}
//             >
//               Order Now
//             </Button>
//           </activeOrderFetcher.Form>

//           {/* Product Details */}
//           <div className="space-y-3 pt-4">
//             {collections.length > 0 && (
//               <div>
//                 <span className="font-medium text-gray-700">Category: </span>
//                 <span className="text-gray-600">{collections.join(', ')}</span>
//               </div>
//             )}
//             {facetValues.length > 0 && (
//               <div>
//                 <span className="font-medium text-gray-700">Tags: </span>
//                 <span className="text-gray-600">{facetValues.join(', ')}</span>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProductDetail;

import { ArrowPathIcon, CheckIcon } from '@heroicons/react/24/outline';
import {
  FetcherWithComponents,
  useNavigate,
  useOutletContext,
} from '@remix-run/react';
import { Facebook, Instagram, Linkedin } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CartLoaderData } from '~/routes/api.active-order';
import { Button } from '../Button';
import { QuantityAdjuster } from '../cart/QuantityAdjuster';
import PriceWithDiscount from './PriceWithDiscount';
import { DynamicPrice } from './DynamicPrice';

interface VariantPrice {
  customFields?: {
    discountPrice?: number | null;
    discountPercentage?: number | null;
  } | null;
}

interface Variant {
  id: string;
  name: string;
  priceWithTax: number;
  sku: string;
  currencyCode: string;
  stockLevel: string;
  prices?: VariantPrice[];
}

interface ProductDetailProps {
  name: string;
  description: string;
  images: string[];
  variants: Variant[];
  collections: string[];
  facetValues: string[];
}

const ProductDetail = ({
  name,
  description,
  images,
  variants,
  collections,
  facetValues,
}: ProductDetailProps) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    variants[0]?.id || '',
  );
  const navigate = useNavigate();

  // Get selected variant
  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0];

  // Get discount percent from backend
  const discountPercent =
    selectedVariant?.prices?.[0]?.customFields?.discountPercentage ?? 0;

  // Prices
  const currencyCode = selectedVariant?.currencyCode;
  const originalPrice = selectedVariant?.priceWithTax || 0;
  const discountedPrice =
    selectedVariant?.prices?.[0]?.customFields?.discountPrice ?? originalPrice;

  // Current page URL for sharing
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `Check out this amazing product: ${name}`;

  const handleSocialShare = (platform: string) => {
    let url = '';
    switch (platform) {
      case 'Facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          shareUrl,
        )}&quote=This%20Product%20is%20amazing!`;
        break;
      case 'Instagram':
        navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        alert('Link copied to clipboard! You can now paste it on Instagram.');
        return;
      case 'LinkedIn':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          shareUrl,
        )}&quote=This%20Product%20is%20amazing!`;
        break;
      default:
        return;
    }
    if (url) window.open(url, '_blank', 'width=600,height=400');
  };

  const { activeOrderFetcher } = useOutletContext<{
    activeOrderFetcher: FetcherWithComponents<
      CartLoaderData & { shouldRedirect: boolean }
    >;
  }>();
  const { activeOrder } = activeOrderFetcher.data ?? {};

  const currentProductVariantLineId = useMemo(() => {
    const lineVariant = activeOrder?.lines?.find(
      (line) => line.productVariant.id === selectedVariantId,
    );
    return lineVariant?.id;
  }, [activeOrder?.lines, selectedVariantId]);

  const orderLine = activeOrder?.lines.find(
    (l) => l.productVariant.id === selectedVariantId,
  );
  const qtyInCart = orderLine?.quantity ?? 0;

  const handleAddToCartAndCheckout = async (variantId: string) => {
    activeOrderFetcher.submit(
      {
        action: 'addItemToOrderAndCheckout',
        variantId: variantId,
      },
      {
        method: 'post',
        action: '/api/active-order',
      },
    );
  };

  useEffect(() => {
    if (activeOrderFetcher.data?.shouldRedirect) {
      window.location.href = '/checkout';
    }
  }, [activeOrderFetcher.data]);

  const socialIcons = [
    { name: 'Facebook', icon: <Facebook />, color: 'bg-blue-600' },
    { name: 'Instagram', icon: <Instagram />, color: 'bg-pink-500' },
    { name: 'LinkedIn', icon: <Linkedin />, color: 'bg-blue-700' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Left - Images */}
        <div className="flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-2 overflow-auto">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 border-2 rounded-lg overflow-hidden ${
                  selectedImage === index ? 'border-primary' : 'border-gray-200'
                }`}
              >
                <img
                  src={image}
                  alt={`${name} view ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
          {/* Main Image */}
          <div className="flex-1 rounded-lg overflow-hidden">
            <img
              src={images[selectedImage] || images[0]}
              alt={name}
              className="w-full h-96 sm:h-[500px] object-cover"
            />
          </div>
        </div>

        {/* Right - Info */}
        <div className="space-y-6">
          {/* Discount Badge */}
          {discountPercent > 0 && (
            <div className="inline-block bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">
              {discountPercent}% OFF
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-3">
            <PriceWithDiscount
              priceWithTax={originalPrice}
              currencyCode={currencyCode}
              discountPrice={discountedPrice}
              discountPercentage={discountPercent}
            />
          </div>

          {/* Product Name */}
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {name}
          </h1>

          {/* Description */}
          <div
            className="text-gray-600 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: description }}
          />

          {/* Stock */}
          <div className="text-sm">
            <span
              className={`font-medium ${
                selectedVariant?.stockLevel === 'OUT_OF_STOCK'
                  ? 'text-red-600'
                  : selectedVariant?.stockLevel === 'LOW_STOCK'
                  ? 'text-orange-600'
                  : 'text-green-600'
              }`}
            >
              {selectedVariant?.stockLevel === 'OUT_OF_STOCK'
                ? 'Out of Stock'
                : selectedVariant?.stockLevel === 'LOW_STOCK'
                ? 'Low Stock'
                : 'In Stock'}
            </span>
          </div>

          {/* Social Share */}
          <div className="border-t border-b border-gray-200 py-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">
                Share item:
              </span>
              <div className="flex gap-2">
                {socialIcons.map((social) => (
                  <button
                    key={social.name}
                    onClick={() => handleSocialShare(social.name)}
                    className={`w-12 h-12 rounded-2xl ${social.color} text-white flex items-center justify-center shadow-sm hover:shadow-md transform hover:scale-105 transition-all duration-200 border border-white/10`}
                    title={`Share on ${social.name}`}
                  >
                    <span className="w-6 h-6">{social.icon}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cart Form */}
          <activeOrderFetcher.Form
            method="post"
            action="/api/active-order"
            className="space-y-6"
          >
            <input type="hidden" name="action" value="addItemToOrder" />

            {/* Variant Select */}
            {variants.length > 1 ? (
              <div className="space-y-3">
                <label
                  htmlFor="productVariant"
                  className="block text-sm font-semibold text-gray-800"
                >
                  Select Variant
                </label>
                <select
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors shadow-sm hover:border-gray-400"
                  id="productVariant"
                  value={selectedVariantId}
                  name="variantId"
                  onChange={(e) => setSelectedVariantId(e.target.value)}
                >
                  {variants.map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {variant.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <input type="hidden" name="variantId" value={selectedVariantId} />
            )}

            {/* Quantity Adjuster */}
            {currentProductVariantLineId && (
              <div className="flex justify-center">
                <div className="inline-flex items-center bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <span className="text-sm font-medium text-gray-600 px-3 py-2">
                    Quantity:
                  </span>
                  <QuantityAdjuster
                    lineId={currentProductVariantLineId}
                    quantity={qtyInCart}
                  />
                </div>
              </div>
            )}

            {/* Add to Cart */}
            <Button
              type="submit"
              className={`w-full py-4 px-6 text-base font-semibold rounded-lg transition-all duration-200 shadow-sm ${
                activeOrderFetcher.state !== 'idle' ||
                selectedVariant?.stockLevel === 'OUT_OF_STOCK'
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : qtyInCart > 0
                  ? 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
                  : 'bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg'
              }`}
              disabled={
                activeOrderFetcher.state !== 'idle' ||
                selectedVariant?.stockLevel === 'OUT_OF_STOCK'
              }
            >
              {qtyInCart ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckIcon className="w-5 h-5" />
                  <span>{qtyInCart} in cart</span>
                </span>
              ) : activeOrderFetcher.state === 'submitting' ? (
                <span className="flex items-center justify-center gap-3">
                  <span>Adding to cart</span>
                  <ArrowPathIcon className="w-5 h-5 animate-spin" />
                </span>
              ) : selectedVariant?.stockLevel === 'OUT_OF_STOCK' ? (
                'Out of Stock'
              ) : (
                'Add to Cart'
              )}
            </Button>

            <Button
              type="button"
              className={`w-full py-4 px-6 text-base font-semibold rounded-lg transition-all duration-200 shadow-sm ${
                activeOrderFetcher.state !== 'idle' ||
                selectedVariant?.stockLevel === 'OUT_OF_STOCK'
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg'
              }`}
              onClick={() => handleAddToCartAndCheckout(selectedVariantId)}
            >
              Order Now
            </Button>
          </activeOrderFetcher.Form>

          {/* Product Details */}
          <div className="space-y-3 pt-4">
            {collections.length > 0 && (
              <div>
                <span className="font-medium text-gray-700">Category: </span>
                <span className="text-gray-600">{collections.join(', ')}</span>
              </div>
            )}
            {facetValues.length > 0 && (
              <div>
                <span className="font-medium text-gray-700">Tags: </span>
                <span className="text-gray-600">{facetValues.join(', ')}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
