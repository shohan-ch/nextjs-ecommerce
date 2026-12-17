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
import { useEffect, useImperativeHandle, useState } from "react";
import { Control } from "react-hook-form";
import { ProductFormType } from "./ProductDetails";
import UploadAttachment from "./UploadAttachment";

type Props = {
  variationId: number;
  control: Control<ProductFormType>;
  ref: any;
  variationData?: Variation[];
};

export type Variation = {
  sizeId?: number;
  weightId?: number;
  pieceId?: number;
  quantity?: number;
  price?: number;
  colorId?: number;
  images?: any[];
  videos?: any[];
  sizes?: any[];
};

export type SelectedColor = {
  id: number;
  images?: any[];
  videos?: any[];
};

const getVariationsForSelection = (
  previous: Variation[],
  selectedSizes: number[],
  selectedColors: SelectedColor[],
  selectedWeights: number[],
  selectedPieces: number[],
) => {
  const sizeIds = selectedSizes.length > 0 ? selectedSizes : [undefined];
  const colorIds =
    selectedColors.length > 0
      ? selectedColors.map((color) => color.id)
      : [undefined];
  const weightIds = selectedWeights.length > 0 ? selectedWeights : [undefined];
  const pieceIds = selectedPieces.length > 0 ? selectedPieces : [undefined];

  if (
    selectedSizes.length === 0 &&
    selectedColors.length === 0 &&
    selectedWeights.length === 0 &&
    selectedPieces.length === 0
  ) {
    return [];
  }

  const getVariation = (
    sizeId?: number,
    colorId?: number,
    weightId?: number,
    pieceId?: number,
  ) =>
    previous.find(
      (variation) =>
        variation.sizeId === sizeId &&
        variation.colorId === colorId &&
        variation.weightId === weightId &&
        variation.pieceId === pieceId,
    ) ?? {
      sizeId,
      colorId,
      weightId,
      pieceId,
      quantity: 0,
      price: 0,
      images: [],
      videos: [],
    };

  return colorIds.flatMap((colorId) =>
    sizeIds.flatMap((sizeId) =>
      weightIds.flatMap((weightId) =>
        pieceIds.map((pieceId) =>
          getVariation(sizeId, colorId, weightId, pieceId),
        ),
      ),
    ),
  );
};

const ProductUploadByVariation = ({
  variationData = [],
  variationId,
  control,
  ref,
}: Props) => {
  const [selectedValue, setSelectedValue] = useState<number>();
  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const [selectedWeights, setSelectedWeights] = useState<number[]>([]);
  const [selectedPieces, setSelectedPieces] = useState<number[]>([]);
  // const [selectedColors, setSelectedColors] = useState<number[]>([]);
  const [selectedColors, setSelectedColors] = useState<SelectedColor[]>([]);
  const [variations, setVariations] = useState<Variation[]>(variationData);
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
    {
      id: 3,
      name: "Green",
    },
  ];
  const weights = [
    {
      id: 1,
      name: "1 Kg",
    },
    {
      id: 2,
      name: "2 Kg",
    },
    {
      id: 3,
      name: "3 Kg",
    },
  ];
  const pieces = [
    {
      id: 1,
      name: "One",
    },
    {
      id: 2,
      name: "Two",
    },
    {
      id: 3,
      name: "Three",
    },
  ];

  useEffect(() => {
    // Size
    if (variationId === 1) {
      setSelectedSizes(variationData.flatMap((v: any) => v.sizeId));
    }
    // Color
    if (variationId === 2) {
      setSelectedColors(
        variationData.flatMap((v: any) => ({
          id: v.colorId,
        })),
      );
    }
    // Size & Color
    if (variationId === 3) {
      let result: Variation[] = [];
      let sizes = variationData[0].sizes?.flatMap((f) => f.sizeId);
      setSelectedSizes(sizes ?? []);
      setSelectedColors(
        variationData.flatMap((v: any) => ({
          id: v.colorId,
          images: v.images,
          videos: v.videos,
        })),
      );

      variationData.forEach((v) => {
        v.sizes?.forEach((s) => {
          result.push({
            colorId: v.colorId,
            sizeId: s.sizeId,
            quantity: s.quantity,
            price: s.price,
          });
        });

        setVariations(result);
      });
    }

    if (variationId === 4) {
      setSelectedWeights(variationData.flatMap((v: any) => v.weightId));
    }
    if (variationId === 5) {
      setSelectedPieces(variationData.flatMap((v: any) => v.pieceId));
    }
  }, []);

  // useEffect(() => {
  //   setSelectedColors([]);
  //   setSelectedSizes([]);
  //   setSelectedWeights([]);
  //   setSelectedPieces([]);
  //   setVariations([]);
  // }, [variationId]);

  const addSize = (sizeId: number) => {
    if (selectedSizes.includes(sizeId)) return;

    const nextSizes = [...selectedSizes, sizeId];
    setSelectedSizes(nextSizes);
    setVariations((previous) =>
      getVariationsForSelection(
        previous,
        nextSizes,
        selectedColors,
        selectedWeights,
        selectedPieces,
      ),
    );
  };

  const addColor = (colorId: number) => {
    if (selectedColors.some((color) => color.id === colorId)) return;

    const nextColors = [
      ...selectedColors,
      { id: colorId, images: [], videos: [] },
    ];
    setSelectedColors(nextColors);
    setVariations((previous) =>
      getVariationsForSelection(
        previous,
        selectedSizes,
        nextColors,
        selectedWeights,
        selectedPieces,
      ),
    );
  };

  const addWeight = (weightId: number) => {
    if (selectedWeights.includes(weightId)) return;

    const nextWeights = [...selectedWeights, weightId];
    setSelectedWeights(nextWeights);
    setVariations((previous) =>
      getVariationsForSelection(
        previous,
        selectedSizes,
        selectedColors,
        nextWeights,
        selectedPieces,
      ),
    );
  };

  const addPieces = (pieceId: number) => {
    if (selectedPieces.includes(pieceId)) return;

    const nextPieces = [...selectedPieces, pieceId];
    setSelectedPieces(nextPieces);
    setVariations((previous) =>
      getVariationsForSelection(
        previous,
        selectedSizes,
        selectedColors,
        selectedWeights,
        nextPieces,
      ),
    );
  };

  const getVariantOptions = ({
    label,
    onAdd,
    items,
  }: {
    label: string;
    onAdd: (value: number) => void;
    items: { id: number; name: string }[];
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
          const value = Number(e.currentTarget.value);
          if (value) {
            onAdd(value);
          }

          setSelectedValue(0);
        }}
      >
        Add {label}
      </Button>
    </Box>
  );

  const handleDeleteVariation = (index: number) => {
    const updatedVariations = variations.filter((_, i) => i !== index);
    setVariations(updatedVariations);
    if (updatedVariations.length === 0) {
      setSelectedSizes([]);
      setSelectedColors([]);
      setSelectedWeights([]);
      setSelectedPieces([]);
      setSelectedValue(undefined);
    }
  };

  const handleVariationChange = (
    index: number,
    field: "quantity" | "price",
    value: number,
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
      data = variations.flatMap((f) => ({ ...f, variationId }));
    }

    return {
      variations: data,
    };
  });

  console.log(selectedSizes, "Sizes");
  // console.log(selectedColors, "Colors");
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
            onAdd: addSize,
            items: sizes,
          })}

        {(variationId == 2 || variationId == 3) &&
          getVariantOptions({
            label: "color",
            onAdd: addColor,
            items: colors,
          })}

        {variationId === 4 &&
          getVariantOptions({
            label: "weight",
            onAdd: addWeight,
            items: weights,
          })}

        {variationId === 5 &&
          getVariantOptions({
            label: "pieces",
            onAdd: addPieces,
            items: pieces,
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

                  {selectedWeights.length > 0 && (
                    <TableCell width={"80px"}>Weight</TableCell>
                  )}

                  {selectedPieces.length > 0 && (
                    <TableCell width={"80px"}>Pieces</TableCell>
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
                    key={`${row.colorId ?? "color"}-${row.sizeId ?? "size"}-${row.weightId ?? "weight"}-${row.pieceId ?? "pieces"}`}
                    sx={{
                      "&:last-child td, &:last-child th": { border: 0 },
                      "& .MuiTableCell-root": {
                        padding: "10px",
                      },
                    }}
                  >
                    {row.sizeId && (
                      <TableCell component="th" scope="row">
                        {sizes.find((s) => s.id === row.sizeId)?.name}
                      </TableCell>
                    )}

                    {row.colorId && (
                      <TableCell component="th" scope="row">
                        {colors.find((s) => s.id === row.colorId)?.name}
                      </TableCell>
                    )}

                    {row.weightId && (
                      <TableCell component="th" scope="row">
                        {
                          weights.find((weight) => weight.id === row.weightId)
                            ?.name
                        }
                      </TableCell>
                    )}

                    {row.pieceId && (
                      <TableCell component="th" scope="row">
                        {pieces.find((piece) => piece.id === row.pieceId)?.name}
                      </TableCell>
                    )}

                    <TableCell>
                      <TextField
                        variant="outlined"
                        size="small"
                        value={row.quantity || ""}
                        onChange={(e) =>
                          handleVariationChange(
                            index,
                            "quantity",
                            Number(e.target.value),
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
                        value={row.price || ""}
                        onChange={(e) =>
                          handleVariationChange(
                            index,
                            "price",
                            Number(e.target.value),
                          )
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
