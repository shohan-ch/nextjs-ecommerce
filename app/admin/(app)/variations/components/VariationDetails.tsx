"use client";

import BaseInputController from "@/componentsBase/form/BaseInputController";
import { useConfirmService } from "@/providers/ConfirmProvider";
import { useModalService } from "@/providers/ModalProvider";
import { useSnackBar } from "@/providers/SnackbarProvider";
import {
  useCreateVariationMutation,
  useUpdateVariationMutation,
} from "@/store/api/admin/variationApi";
import { IVariation } from "@/types/type";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Stack } from "@mui/material";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

type Props = {
  data?: IVariation;
};

const VariationForm = z.object({
  name: z.string("Name is required").trim().nonempty(),
  status: z.number("Status is required"),
});

type VariationFormType = z.infer<typeof VariationForm>;

type ValidationError = {
  property: keyof VariationFormType;
  constraints?: Record<string, string>;
};

const VariationDetails = ({ data }: Props) => {
  const snackbar = useSnackBar();
  const confirmService = useConfirmService();
  const [createApi] = useCreateVariationMutation();
  const [updateApi] = useUpdateVariationMutation();
  const modal = useModalService();
  const { control, handleSubmit, setError, setValues } =
    useForm<VariationFormType>({
      mode: "onChange",
      resolver: zodResolver(VariationForm),
    });

  useEffect(() => {
    if (data) {
      setValues({
        name: data.name,
        status: data.status ?? 0,
      });
    }
  }, [data, setValues]);

  const onSubmit = async (formData: VariationFormType) => {
    confirmService.open({
      title: "Are you sure?",
      onOk: async () => {
        try {
          if (data) {
            await updateApi({ ...formData, id: data.id }).unwrap();
          } else {
            await createApi(formData).unwrap();
          }
          snackbar?.open({
            type: "success",
            message: (data ? "Updated" : "Create") + " Successfully",
          });
          modal.close();
          confirmService.close();
        } catch (error) {
          const validationErrors = (
            error as { data?: { errors?: ValidationError[] } }
          )?.data?.errors;

          if (validationErrors) {
            validationErrors.forEach(({ property, constraints }) => {
              Object.values(constraints ?? {}).forEach((message) =>
                setError(property, { message }),
              );
            });
          } else {
            snackbar?.open({
              type: "error",
              message: "Failed to save Variation!",
            });
          }
          confirmService.close();
        }
      },
    });
  };

  return (
    <>
      <Stack direction="column" spacing={3} className="mt-3">
        <BaseInputController
          placeHolder="Name"
          label="Variation Name"
          control={control}
          name="name"
        />

        <Box sx={{ width: "40%" }}>
          <BaseInputController
            placeHolder="Status"
            label="Status"
            control={control}
            name="status"
            type="select"
            items={[
              { name: "Active", value: 1 },
              { name: "Inactive", value: 0 },
            ]}
            checkedItem={1}
          />
        </Box>
      </Stack>

      <Stack
        className="pt-12"
        direction="row"
        spacing={2}
        sx={{ justifyContent: "end" }}
      >
        <Button variant="outlined" onClick={modal.close}>
          Cancel
        </Button>
        <Button onClick={handleSubmit(onSubmit)} variant="contained">
          {data ? "Update" : "Add"}
        </Button>
      </Stack>
    </>
  );
};

export default React.memo(VariationDetails);
