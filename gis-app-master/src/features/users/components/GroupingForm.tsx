import Button from "@/components/Button";
import CustomSelect from "@/components/Form/CustomSelect";
import { OptionType } from "@/components/types";
import FormWrapper from "@/components/Form/FormWrapper";
import SubmitButton from "@/components/Form/SubmitButton";
import Image from "next/image";
import { FormEvent, useState } from "react";
import { Modal } from "react-bootstrap";
import { SingleValue } from "react-select";
import rolesBlack from "@/public/icons/rolesBlack.svg";
import { updateUserRole } from "../services";
import { RoleOption as Option } from "../types";
interface Props {
  id: number;
  options: Option[];
  userName: string;
}

const GroupingForm = ({ id, options, userName }: Props) => {
  const [selectedOptions, setSelectedOptions] = useState<Option[]>([]);
  const modalId = `groupModal-${id}`;
  const [refresh, setRefresh] = useState(false);
  const [show, setShow] = useState(false);

  const handleShow = async () => {
    setShow(true);
    setRefresh(!refresh);
  };
  const handleClose = () => setShow(false);

  const handleSelectGroup = (
    newValue: SingleValue<{ value: string; label: string }>,
  ) => {
    if (newValue) {
      const selectedOptions = {
        id: Number(newValue.value),
        name: newValue.label,
      };
      setSelectedOptions([selectedOptions]);
    } else {
      setSelectedOptions([]);
    }
  };



  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const roleName = selectedOptions
      ? selectedOptions.map((group) => group.name)
      : null;

    try {
      await updateUserRole(userName, roleName);
      handleClose();
    } catch (error) {
      console.error("Error submitting data:", error);
    }
  };

  const availableOptions: OptionType[] = options.map((group) => ({
    value: group.id.toString(),
    label: group.name,
  }));

  const selectedValues: OptionType[] = selectedOptions.map((group) => ({
    value: group.id.toString(),
    label: group.name,
  }));

  return (
    <>
      <div>
        <Button
          type="button"
          onClick={handleShow}
          className="btn btn-sm"
          data-bs-target={`#${modalId}`}
          data-bs-toggle="tooltip"
          data-bs-placement="top"
          title="Role"
        >
          <Image src={rolesBlack} alt="rolesBlack" width={26} height={26} />
        </Button>

        <Modal
          show={show}
          onHide={handleClose}
          aria-labelledby="contained-modal-title-vcenter"
          centered
          dialogClassName="custom-modal"
          id={modalId}
        >
          <Modal.Body
            className="p-0"
            style={{ background: "rgba(156,255,255,0)" }}
          >
            <FormWrapper heading="Select Role">
              <form onSubmit={handleSubmit}>
                <div
                  className="col text-start mt-0"
                  style={{ marginBottom: "10px" }}
                >
                  <CustomSelect
                    id="role"
                    options={availableOptions}
                    value={selectedValues}
                    onChangeSingle={handleSelectGroup}
                    placeholder="Choose Role"
                    closeMenuOnSelect
                  />
                </div>
                <SubmitButton>Save Role</SubmitButton>
              </form>
            </FormWrapper>
          </Modal.Body>
        </Modal>
      </div>
    </>
  );
};

export default GroupingForm;
