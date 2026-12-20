import BaseInputController from "@/componentsBase/form/BaseInputController";
import { useConfirmService } from "@/providers/ConfirmProvider";
import { useModalService } from "@/providers/ModalProvider";
import { useSnackBar } from "@/providers/SnackbarProvider";
import {
  useCreateColorMutation,
  useUpdateColorMutation,
} from "@/store/api/admin/colorApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Stack } from "@mui/material";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

type Props = {
  data?: any;
};

const ColorForm = z.object({
  name: z.string("Name is required").trim().nonempty(),
  colorCode: z.string("Color code is required").trim().nonempty(),
  status: z.number("Status is required"),
});

type ColorFormType = z.infer<typeof ColorForm>;

type ValidationError = {
  property: keyof ColorFormType;
  constraints?: Record<string, string>;
};
const ColorDetails = ({ data }: Props) => {
  const snackbar = useSnackBar();
  const confirmService = useConfirmService();

  const [createApi, result] = useCreateColorMutation();
  const [updateApi, updateResult] = useUpdateColorMutation();
  let modal = useModalService();
  const { control, handleSubmit, setError, setValues } = useForm({
    mode: "onChange",
    resolver: zodResolver(ColorForm),
  });

  useEffect(() => {
    if (data) {
      setValues({
        name: data.name,
        colorCode: data.colorCode,
        status: data.status,
      });
    }
  }, []);
  const onSubmit = async (formData: ColorFormType) => {
    confirmService.open({
      title: "Are you sure?",
      onOk: async () => {
        try {
          if (data) {
            await updateApi({ ...formData, id: data.id }).unwrap();
          } else {
            console.log("form data ====", formData);

            await createApi({ ...formData }).unwrap();
          }
          snackbar?.open({
            type: "success",
            message: (data ? "Updated" : "Create") + " Successfully",
          });
          modal.close();
          confirmService.close();
        } catch (error) {
          if (error) {
            const validationErrors = (
              error as { data?: { errors?: ValidationError[] } }
            )?.data?.errors;
            if (validationErrors) {
              validationErrors.forEach(({ property, constraints }) => {
                Object.values(constraints!).forEach((message) =>
                  setError(property, {
                    message,
                  }),
                );
              });
            } else {
              console.log(error);
              snackbar?.open({
                type: "error",
                message: "Failed to save Color!",
              });
            }
          }
          confirmService.close();
        }
      },
    });
  };

  console.log("color child");

  return (
    <>
      <Stack direction={"column"} spacing={3} className="mt-3">
        <BaseInputController
          placeHolder="Name"
          label="Color Name"
          control={control}
          name="name"
        />
        <BaseInputController
          placeHolder="Code"
          label="Color Code"
          control={control}
          name="colorCode"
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
          Cancel{" "}
        </Button>
        <Button onClick={handleSubmit(onSubmit)} variant="contained">
          {data ? "Update" : "Add"}
        </Button>
      </Stack>
    </>
  );
};

export default React.memo(ColorDetails);
