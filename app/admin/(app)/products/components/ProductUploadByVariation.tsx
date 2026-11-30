import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Control } from "react-hook-form";
import { ProductFormType } from "./ProductDetails";
import {
  Box,
  Button,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import { CloseOutlined, DeleteOutlineOutlined } from "@mui/icons-material";
import { se } from "date-fns/locale";
import BaseUpload from "@/componentsBase/Upload/BaseUpload";

type Props = {
  variationId: number;
  control: Control<ProductFormType>;
};

type Variation = {
  sizeId: number;
  quantity: number;
  price: number;
  colorId?: number;
  images?: any[];
  videos?: any[];
};

const ProductUploadByVariation = ({ variationId, control }: Props) => {
  const [selectedValue, setSelectedValue] = useState<number>();
  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const [selectedColors, setSelectedColors] = useState<number[]>([]);
  const [variations, setVariations] = useState<Variation[]>([]);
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
        defaultValue=""
        value={selectedValue ?? ""}
        onChange={(e) => setSelectedValue(Number(e.target.value))}
      >
        {items.map((item) => (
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
        onClick={(e) => {
          let value = Number(e.currentTarget.value);
          if (value)
            setState((prev) =>
              !prev.includes(value) || prev.length == 0
                ? [...prev, value]
                : prev,
            );
          setSelectedValue(0);
        }}
      >
        Add {label}
      </Button>
    </Box>
  );

  console.log(selectedSizes, "sz");
  console.log(selectedColors, "Color sz");

  useEffect(() => {
    let variationResult: Variation[] = [];
    if (selectedSizes.length) {
      variationResult = selectedSizes.map((s) => ({
        sizeId: s,
        quantity: 0,
        price: 0,
        images: [],
        videos: [],
      }));

      if (selectedColors.length) {
        let result: Variation[] = [];
        if (selectedSizes.length) {
          selectedColors.forEach((c) => {
            variationResult.forEach((size) => {
              // return {
              //   ...size,
              //   colorId: c,
              // };
              result.push({
                ...size,
                colorId: c,
              });
            });
          });
        }
        variationResult = result;
      }

      setVariations(variationResult);
    }
  }, [selectedValue, selectedSizes, selectedColors]);

  useEffect(() => {
    setSelectedColors([]);
    setSelectedSizes([]);
    setVariations([]);
  }, [variationId]);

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

      {variations.length > 0 && (
        <TableContainer component={Paper} className="mt-5">
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  "& .MuiTableCell-root": {
                    padding: "10px",
                    fontWeight: 600,
                  },
                }}
              >
                <TableCell width={"80px"}>Size</TableCell>
                <TableCell width={"80px"}>Quantity</TableCell>
                <TableCell width={"80px"}>Price (BDT)</TableCell>

                {selectedColors.length > 0 && (
                  <TableCell width={"80px"}>Color</TableCell>
                )}

                <TableCell sx={{ minWidth: "80px" }}>Images</TableCell>
                <TableCell sx={{ minWidth: "80px" }}>Videos</TableCell>
                <TableCell width={"80px"}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {variations.map((row, index) => (
                <TableRow
                  key={index}
                  sx={{
                    "&:last-child td, &:last-child th": { border: 0 },
                    "& .MuiTableCell-root": {
                      padding: "10px",
                    },
                  }}
                >
                  <TableCell component="th" scope="row">
                    {sizes.find((s) => s.id === row.sizeId)?.name}
                  </TableCell>
                  <TableCell>
                    <TextField variant="outlined" size="small" />
                  </TableCell>
                  <TableCell>
                    {/* {row.price} */}
                    <TextField variant="outlined" size="small" />
                  </TableCell>

                  {selectedColors.length > 0 && (
                    <TableCell width={"80px"}>
                      {colors.find((s) => s.id === row.colorId)?.name}
                    </TableCell>
                  )}

                  <TableCell>
                    Upload
                    {/* <BaseUpload
                    control={control}
                    name="image"
                    type="button"
                    isMultiple
                  /> */}
                  </TableCell>
                  <TableCell>{row.videos}</TableCell>
                  <TableCell>
                    <IconButton
                      // onClick={(event) => handleDelete(row.id, event.currentTarget)}
                      size="small"
                    >
                      <DeleteOutlineOutlined color="primary" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
};

export default ProductUploadByVariation;
