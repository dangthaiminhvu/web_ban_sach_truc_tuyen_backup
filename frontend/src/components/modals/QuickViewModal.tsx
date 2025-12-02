// import React from "react";
// import {
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   Typography,
//   Box,
//   Button,
//   Rating,
//   Divider,
//   Stack,
// } from "@mui/material";
// import type { Book } from "../../types/Book";

// interface QuickViewModalProps {
//   open: boolean;
//   onClose: () => void;
//   product: Book | null;
// }

// const QuickViewModal: React.FC<QuickViewModalProps> = ({
//   open,
//   onClose,
//   product,
// }) => {
//   if (!product) return null;

//   return (
//     <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
//       <DialogTitle>Quick View</DialogTitle>
//       <DialogContent>
//         <Box display="flex" gap={4} flexDirection={{ xs: "column", md: "row" }}>
//           {/* Left: Book Image */}
//           <Box flex={1}>
//             <img
//               src={product.coverImageUrl}
//               alt={product.title}
//               style={{ width: "100%", borderRadius: 8 }}
//             />
//           </Box>

//           {/* Right: Book Details */}
//           <Box flex={2}>
//             <Typography variant="h5" gutterBottom>
//               {product.title}
//             </Typography>
//             <Rating value={product.averageRating} precision={0.1} readOnly />
//             <Typography variant="h6" color="primary" mt={1}>
//               {product.price.toLocaleString()}₫
//               {product.oldPrice && (
//                 <Typography
//                   component="span"
//                   variant="body2"
//                   color="text.secondary"
//                   sx={{ textDecoration: "line-through", marginLeft: 1 }}
//                 >
//                   {product.oldPrice.toLocaleString()}₫
//                 </Typography>
//               )}
//             </Typography>
//             {typeof product.discount === "number" && product.discount > 0 && (
//               <Typography variant="body2" color="error">
//                 -{product.discount}%
//               </Typography>
//             )}

//             <Divider sx={{ my: 2 }} />

//             <Stack spacing={1}>
//               <Typography variant="body2">
//                 <strong>Language:</strong> {product.language}
//               </Typography>
//               <Typography variant="body2">
//                 <strong>Author:</strong>
//                 {product.author?.firstName + product.author?.lastName}
//               </Typography>
//               {product.translator && (
//                 <Typography variant="body2">
//                   <strong>Translator:</strong> {product.translator}
//                 </Typography>
//               )}
//               <Typography variant="body2">
//                 <strong>Publisher:</strong> {product.publisher?.name}
//               </Typography>
//               <Typography variant="body2">
//                 <strong>Book Type:</strong> {product.bookType?.name}
//               </Typography>
//               <Typography variant="body2">
//                 <strong>Size:</strong> {product.size}
//               </Typography>
//               <Typography variant="body2">
//                 <strong>Pages:</strong> {product.pageNumber}
//               </Typography>
//               <Typography variant="body2">
//                 <strong>Weight:</strong> {product.weight}g
//               </Typography>
//               <Typography variant="body2">
//                 <strong>Cover:</strong> {product.bookCover}
//               </Typography>
//               <Typography variant="body2">
//                 <strong>Tag:</strong> {product.tag}
//               </Typography>
//               <Typography variant="body2">
//                 <strong>In Stock:</strong> {product.quantity}
//               </Typography>
//             </Stack>

//             <Typography variant="body1" mt={2}>
//               {product.description}
//             </Typography>

//             <Box mt={3}>
//               <Button variant="contained" color="primary">
//                 Add to Cart
//               </Button>
//             </Box>
//           </Box>
//         </Box>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default QuickViewModal;
