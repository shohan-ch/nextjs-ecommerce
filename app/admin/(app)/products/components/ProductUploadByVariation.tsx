import { DeleteOutlineOutlined } from "@mui/icons-material";
import {
  Box,
  Button,
  IconButton,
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
  Typography,
} from "@mui/material";
import {
  Dispatch,
  SetStateAction,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { Control } from "react-hook-form";
import { ProductFormType } from "./ProductDetails";
import BaseUpload from "@/componentsBase/Upload/BaseUpload";
import UploadAttachment from "./UploadAttachment";

type Props = {
  variationId: number;
  control: Control<ProductFormType>;
  ref: any;
};

export type Variation = {
  sizeId?: number;
  quantity: number;
  price: number;
  colorId?: number;
  images?: any[];
  videos?: any[];
};

export type SelectedColor = {
  id: number;
  images: any[];
  videos: any[];
};

const ProductUploadByVariation = ({ variationId, control, ref }: Props) => {
  const [selectedValue, setSelectedValue] = useState<number>();
  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  // const [selectedColors, setSelectedColors] = useState<number[]>([]);
  const [selectedColors, setSelectedColors] = useState<SelectedColor[]>([]);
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
    {
      id: 40,
      name: "Green",
    },
  ];

  const getVariantOptions = ({
    label,
    setState,
    state,
    items,
  }: {
    label: string;
    setState: Dispatch<SetStateAction<any[]>>;
    state: any[];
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
          if (value) {
            setState((prev) => {
              if (label === "color") {
                if (prev.find((f) => f.id === value)) return prev;
                return [...prev, { id: value, images: [], videos: [] }];
              }
              return prev.includes(value) ? prev : [...prev, value];
            });
          }

          setSelectedValue(0);
        }}
      >
        Add {label}
      </Button>
    </Box>
  );

  useEffect(() => {
    let variationResult: Variation[] = [];

    if (selectedSizes.length > 0) {
      variationResult = selectedSizes.map((s) => ({
        sizeId: s,
        quantity: 0,
        price: 0,
        images: [],
        videos: [],
      }));
    }

    if (selectedColors.length > 0) {
      let result: Variation[] = [];
      if (selectedSizes.length) {
        selectedColors.forEach((c) => {
          variationResult.forEach((variation) => {
            result.push({
              ...variation,
              colorId: c.id,
            });
          });
        });
        variationResult = result;
      } else {
        variationResult = selectedColors.map((c) => ({
          colorId: c.id,
          quantity: 0,
          price: 0,
          images: [],
          videos: [],
        }));
      }
    }

    setVariations(variationResult);
  }, [selectedSizes, selectedColors]);

  useEffect(() => {
    setSelectedColors([]);
    setSelectedSizes([]);
    setVariations([]);
  }, [variationId]);

  const handleDeleteVariation = (index: number) => {
    const updatedVariations = variations.filter((_, i) => i !== index);
    setVariations(updatedVariations);
    if (updatedVariations.length === 0) {
      setSelectedSizes([]);
      setSelectedColors([]);
      setSelectedValue(undefined);
    }
  };

  const handleVariationChange = (
    index: number,
    field: string,
    value: string,
  ) => {
    setVariations((prev) =>
      prev.map((f, i) => {
        if (index == i) {
          return { ...f, [field]: value };
        } else {
          return f;
        }
      }),
    );
  };

  useImperativeHandle(ref, () => {
    let data: any[] = [];

    if (variationId === 3) {
      data = selectedColors.map((s) => {
        return {
          ...s,
          colorId: s.id,
          variationId,
          sizes: variations
            .filter((f) => f.colorId == s.id && f.quantity)
            .flatMap((f) => ({
              quantity: f.quantity,
              price: f.price,
              sizeId: f.sizeId,
            })),
        };
      });
    } else {
      data = variations;
    }

    return {
      variations: data,
    };
  });

  console.log(selectedSizes, "Sizes");
  console.log(selectedColors, "Colors");
  console.log(variations, "variation");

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

      <Stack
        direction={"row"}
        spacing={4}
        className="mt-7"
        sx={{
          alignItems: "flex-start",
        }}
      >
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
                  {selectedSizes.length > 0 && (
                    <TableCell width={"80px"}>Sizes</TableCell>
                  )}

                  {selectedColors.length > 0 && (
                    <TableCell width={"80px"}>Color</TableCell>
                  )}

                  <TableCell width={"80px"}>Quantity</TableCell>
                  <TableCell width={"80px"}>Price (BDT)</TableCell>

                  {variationId !== 3 && (
                    <TableCell sx={{ minWidth: "80px" }}>Images</TableCell>
                  )}

                  {variationId !== 3 && (
                    <TableCell sx={{ minWidth: "80px" }}>Videos</TableCell>
                  )}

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
                    {selectedSizes.length > 0 && (
                      <TableCell component="th" scope="row">
                        {sizes.find((s) => s.id === row.sizeId)?.name}
                      </TableCell>
                    )}

                    {selectedColors.length > 0 && (
                      <TableCell component="th" scope="row">
                        {colors.find((s) => s.id === row.colorId)?.name}
                      </TableCell>
                    )}

                    <TableCell>
                      <TextField
                        variant="outlined"
                        size="small"
                        onChange={(e) =>
                          handleVariationChange(
                            index,
                            "quantity",
                            e.target.value,
                          )
                        }
                        type="number"
                      />
                    </TableCell>
                    <TableCell>
                      {/* {row.price} */}
                      <TextField
                        variant="outlined"
                        size="small"
                        onChange={(e) =>
                          handleVariationChange(index, "price", e.target.value)
                        }
                        type="number"
                      />
                    </TableCell>

                    {variationId !== 3 && (
                      <TableCell>
                        <UploadAttachment
                          setState={setVariations}
                          index={index}
                          field="images"
                          data={[
                            "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
                            "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
                            "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
                          ]}
                        />
                      </TableCell>
                    )}

                    {variationId !== 3 && (
                      <TableCell>
                        <UploadAttachment
                          setState={setVariations}
                          index={index}
                          field="videos"
                          // data={[
                          //   "http://localhost:5000//uploads/images/banners/1795362301611.mp4",
                          //   "http://localhost:5000//uploads/images/banners/1795362301611.mp4",
                          //   "http://localhost:5000//uploads/images/banners/1795362301611.mp4",
                          // ]}
                        />
                      </TableCell>
                    )}

                    <TableCell>
                      <IconButton
                        onClick={() => handleDeleteVariation(index)}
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

        {/* File upload separatly for  variationId 3 OR size & color varition */}

        {variationId == 3 && selectedColors.length > 0 && (
          <>
            <TableContainer component={Paper} className="mt-5">
              <Typography
                variant="body1"
                sx={{ textAlign: "center", py: 1, fontWeight: 600 }}
              >
                {" "}
                Upload Images & Videos{" "}
              </Typography>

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
                    {selectedColors.length > 0 && (
                      <TableCell width={"80px"}>Color</TableCell>
                    )}

                    <TableCell sx={{ minWidth: "80px" }}>Images</TableCell>
                    <TableCell sx={{ minWidth: "80px" }}>Videos</TableCell>
                    {/* <TableCell width={"80px"}>Action</TableCell> */}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedColors.map((row, index) => (
                    <TableRow
                      key={index}
                      sx={{
                        "&:last-child td, &:last-child th": { border: 0 },
                        "& .MuiTableCell-root": {
                          padding: "10px",
                        },
                      }}
                    >
                      {selectedColors.length > 0 && (
                        <TableCell component="th" scope="row">
                          {colors.find((s) => row.id === s.id)?.name}
                        </TableCell>
                      )}

                      <TableCell>
                        <UploadAttachment
                          setState={setSelectedColors}
                          index={index}
                          field="images"
                          data={[
                            "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
                            "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
                            "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
                          ]}
                        />
                      </TableCell>
                      <TableCell>
                        <UploadAttachment
                          setState={setSelectedColors}
                          index={index}
                          field="videos"
                        />
                      </TableCell>
                      {/* <TableCell>
                        <IconButton
                          onClick={() => handleDeleteVariation(index)}
                          size="small"
                        >
                          <DeleteOutlineOutlined color="primary" />
                        </IconButton>
                      </TableCell> */}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Stack>
    </>
  );
};

export default ProductUploadByVariation;
