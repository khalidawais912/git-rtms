import { EVALUATION_SUPER_GROUP_API, SUPER_GROUP_API } from "@/services/endpoints";
import Button from "@/components/Button";
import CustomSelect from "@/components/Form/CustomSelect";
import { OptionType } from "@/components/types";
import FormWrapper from "@/components/Form/FormWrapper";
import apiClient from "@/services/client";
import Image from "next/image";
import { FormEvent, useState } from "react";
import { Modal } from "react-bootstrap";
import { SingleValue } from "react-select";
import superGroupBlack from "@/public/icons/superGroupBlack.svg";
import { SuperGroupOption as Option } from "../types";
import SubmitButton from "@/components/Form/SubmitButton";
interface Props {
  id: number;
  options: Option[];
  dashboardType?: string;
}

const GroupingForm = ({ id, options, dashboardType }: Props) => {
  const [selectedOptions, setSelectedOptions] = useState<Option[]>([]);
  const modalId = `groupModal-${id}`;
  const [refresh, setRefresh] = useState(false);
  const [show, setShow] = useState(false);

  const SUPER_GROUP_API_Endpoint = dashboardType
    ? EVALUATION_SUPER_GROUP_API
    : SUPER_GROUP_API;

  const fetchSelectedOptions = async () => {
    try {
      const response = await apiClient.get(
        `${SUPER_GROUP_API_Endpoint}/GetSuperGroupByProjectId?ProjectId=${id}`
      );
      const data = response.data.data;
      if (data?.id) {
        const selectedOptions = {
          id: data.id,
          superGroupLabel:
            options.find((option) => option.id === data.id)?.superGroupLabel ||
            "",
        };
        setSelectedOptions([selectedOptions]);
      }
    } catch (error) {
      console.error("Error fetching selected groups:", error);
    }
  };

  const handleShow = async () => {
    setShow(true);
    setRefresh(!refresh);
    if (id) {
      fetchSelectedOptions();
    }
  };

  const handleClose = () => setShow(false);

  const handleSelectGroup = (
    newValue: SingleValue<{ value: string; label: string }>
  ) => {
    if (newValue) {
      const selectedOptions = {
        id: Number(newValue.value),
        superGroupLabel: newValue.label,
      };
      setSelectedOptions([selectedOptions]);
    } else {
      setSelectedOptions([]);
    }
  };



  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const optionId = selectedOptions
      ? selectedOptions.map((group) => group.id)
      : null;

    try {
      if (selectedOptions.length > 0) {
        await apiClient.post(
          `${SUPER_GROUP_API_Endpoint}/AssignSuperGroupToProject?superGroupID=${optionId}&projectID=${id}`
        );
      } else {
        await apiClient.post(
          `${SUPER_GROUP_API_Endpoint}/AssignSuperGroupToProject?projectID=${id}`
        );
      }
      handleClose();
    } catch (error) {
      console.error("Error submitting data:", error);
    }
  };

  const availableOptions: OptionType[] = options.map((group) => ({
    value: group.id.toString(),
    label: group.superGroupLabel,
  }));

  const selectedValues: OptionType[] = selectedOptions.map((group) => ({
    value: group.id.toString(),
    label: group.superGroupLabel,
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
          title="Super Group"
        >
          <Image
            src={superGroupBlack}
            alt="superGroup"
            width={26}
            height={26}
          />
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
            <FormWrapper heading="Select Super Group">
              <form onSubmit={handleSubmit}>
                <div
                  className="col text-start mt-0"
                  style={{ marginBottom: "10px" }}
                >
                  <CustomSelect
                    id="groupSelect"
                    options={availableOptions}
                    value={selectedValues}
                    onChangeSingle={handleSelectGroup}
                    closeMenuOnSelect={true}
                    placeholder="Choose Super Group"
                  />
                </div>
                <SubmitButton>Save Super Group</SubmitButton>
              </form>
            </FormWrapper>
          </Modal.Body>
        </Modal>
      </div>
    </>
  );
};

export default GroupingForm;
