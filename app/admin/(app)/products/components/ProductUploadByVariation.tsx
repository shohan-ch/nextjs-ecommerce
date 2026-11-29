import React, { useState } from "react";
import { Control } from "react-hook-form";
import { ProductFormType } from "./ProductDetails";
import {
  Box,
  Button,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { CloseOutlined } from "@mui/icons-material";

type Props = {
  variationId: number;
  control: Control<ProductFormType>;
};

const ProductUploadByVariation = ({ variationId, control }: Props) => {
  const sizes = [
    {
      id: 1,
      name: "Sm",
    },
    {
      id: 2,
      name: "Md",
    },
  ];

  const colors = [
    {
      id: 1,
      name: "Red",
    },
    {
      id: 2,
      name: "Black",
    },
  ];

  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const [selectedColors, setSelectedColors] = useState([]);

  console.log(selectedSizes, "sz");

  return (
    <>
      <Stack direction="row" spacing={4} className="mt-5">
        <Box
          sx={{
            display: "flex",
            gap: 2,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TextField
            select
            label="Select Size"
            fullWidth
            size="small"
            // value={variaytionId ?? ""}
            onChange={(e) =>
              setSelectedSizes([...selectedSizes, Number(e.target.value)])
            }
          >
            {sizes.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>

          <Button variant="contained" size="small">
            {" "}
            Add Size{" "}
          </Button>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TextField select label="Select Color" fullWidth size="small">
            {colors.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>

          <Button variant="contained" size="small">
            {" "}
            Add Color{" "}
          </Button>
        </Box>
      </Stack>
    </>
  );
};

export default ProductUploadByVariation;
