
import { Dialog } from "primereact/dialog";
import { Dispatch, SetStateAction } from "react";


interface DetailsDialogProps  {
    visible :boolean,   
    setVisible: Dispatch<SetStateAction<boolean>>;
}

const DetailsDialog:React.FC<DetailsDialogProps> = ({visible, setVisible}) => {
  return (
    <>
      <Dialog
        header="Details"
        visible={visible}
        style={{ width: "40vw" }}
        onHide={() => {
          if (!visible) return;
          setVisible(false);
        }}
      >
        <p className="m-0"></p>
      </Dialog>
    </>
  );
};

export default DetailsDialog;
