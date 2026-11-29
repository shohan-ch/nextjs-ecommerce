import React, { Dispatch, SetStateAction, useState } from "react";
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
  const [selectedValue, setSelectedValue] = useState<number>();
  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const [selectedColors, setSelectedColors] = useState<number[]>([]);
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
      id: 11,
      name: "Red",
    },
    {
      id: 222,
      name: "Black",
    },
  ];

  const getVariantOptions = ({
    label,
    setState,
    state,
    items,
  }: {
    label: string;
    setState: Dispatch<SetStateAction<number[]>>;
    state: number[];
    items: any[];
  }) => (
    <Box className="flex-center gap-3">
      <TextField
        select
        label={"Select " + label}
        sx={{
          minWidth: {
            xs: "36vw",
            sm: "150px",
          },
        }}
        size="small"
        onChange={(e) => setSelectedValue(Number(e.target.value))}
      >
        {items
          // .filter((f: any) => !state.includes(f.id))
          .map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
      </TextField>

      <Button
        variant="contained"
        size="small"
        color="success"
        type="button"
        value={selectedValue}
        onClick={(e) => setState([...state, Number(e.currentTarget.value)])}
      >
        Add {label}
      </Button>
    </Box>
  );

  console.log(selectedSizes, "sz");
  console.log(selectedColors, "Color sz");

  return (
    <>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={4}
        className="mt-5"
      >
        {(variationId == 1 || variationId == 3) &&
          getVariantOptions({
            label: "size",
            setState: setSelectedSizes,
            state: selectedSizes,
            items: sizes,
          })}

        {(variationId == 2 || variationId == 3) &&
          getVariantOptions({
            label: "color",
            setState: setSelectedColors,
            state: selectedColors,
            items: colors,
          })}
      </Stack>
    </>
  );
};

export default ProductUploadByVariation;
