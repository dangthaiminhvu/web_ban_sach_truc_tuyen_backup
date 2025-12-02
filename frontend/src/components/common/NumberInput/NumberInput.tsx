// import { TextField } from "@mui/material";

// interface NumberInputProps {
//   label: string;
//   value: number | "";
//   onChange: (value: number | "") => void;
//   sx?: any;
// }

// const NumberInput: React.FC<NumberInputProps> = ({
//   label,
//   value,
//   onChange,
//   sx,
// }) => {
//   return (
//     <TextField
//       type="number"
//       label={label}
//       size="small"
//       value={value}
//       onChange={(e) => {
//         const val = e.target.value;
//         if (val === "" || val === "-") {
//           onChange("");
//         } else {
//           onChange(Math.max(0, Number(val)));
//         }
//       }}
//       inputProps={{ min: 0, step: "1" }}
//       onKeyDown={(e) => {
//         if (["-", "e", "E", "."].includes(e.key)) {
//           e.preventDefault();
//         }
//       }}
//       sx={sx}
//     />
//   );
// };

// Chưa sử dụng
