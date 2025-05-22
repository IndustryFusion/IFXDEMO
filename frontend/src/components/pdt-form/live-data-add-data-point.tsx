import { useState } from 'react';
import { Dialog }   from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown }  from 'primereact/dropdown';
import { Button }    from 'primereact/button';
import '@/styles/pdt-form/live-data-add-data-point.css';

interface Props {
    visible: boolean;
    onHide : () => void;
    onSave : (payload: {
    dataName : string;
    dataType : string | null;
    commVars : { label: string; value: string }[];
    accuracy : string | null;
    unit     : string | null;
    }) => void;

    unitOptions      : { label: string; value: string }[];
    data_type_options: { label: string; value: string }[];
}

type CommVar = { label: string; value: string };

const ACCURACY_OPT = ['0', '0.1', '0.01'].map(a => ({ label: a, value: a }));

export default function AddCustomDataPointDialog({
    visible,
    onHide,
    onSave,
    unitOptions,
    data_type_options,
}: Props) {

    const [dataName, setDataName] = useState('');
    const [dataType, setDataType] = useState<string | null>(null);
    const [commVars, setCommVars] = useState<CommVar[]>([{ label: '', value: '' } ]);
    const [accuracy, setAccuracy] = useState<string | null>(null);
    const [unit, setUnit]         = useState<string>('');


    const header = (
        <div className="acd-header">
            <span className="title">Add Custom Data Point</span>
            <span className="global-pill-input">Custom</span>
        </div>
    );

    const footer = (
    <div className="sub-schema-all-footer -mt-2">
        <Button className="global-button is-grey" onClick={onHide}>
        <span>Discard</span>
        <img src="/button_icons/cancel-circle.svg" alt="Cancel" />
        </Button>
        <Button
            className="ifx-global-button"
            onClick={() =>
                onSave({ dataName, dataType, commVars, accuracy, unit })
            }
        >
            <span>Add Data Point</span>
        </Button>
    </div>
    );


    return (
        <Dialog
            visible={visible}
            onHide={onHide}
            header={header}
            footer={footer}
            style={{ width: '40vw' }}
            className="acd-dialog"
            draggable={false}
            modal
            dismissableMask
            closeOnEscape
        >

            <div className="acd-grid">
                <div className="col">
                    <label>Data Name</label>
                    <InputText
                    placeholder="Enter Custom Data Point Name"
                    className="ifx-input-text"
                    value={dataName}
                    onChange={(e) => setDataName(e.target.value)}
                    />
                </div>

                <div className="col">
                    <label>Data Type</label>
                    <Dropdown
                    value={dataType}
                    options={data_type_options}
                    placeholder="Select Type"
                    filter
                    className="ifx-dropdown-with-icon"
                    onChange={(e) => setDataType(e.value)}
                    />
                </div>
            </div>


            <div className="acd-grid single">
                <label>Communication Variable</label>
                <Button
                    className="add-btn-live-data-custom-data"
                    onClick={() =>
                    setCommVars((v) => [...v, { label: '', value: '' }])
                    }
                >
                    <img src="/button_icons/add-01.svg" alt="Add" />
                </Button>
            </div>


            {commVars.length === 1 ? (

                <div className="acd-grid single">
                    <InputText
                    placeholder="Option 1"
                    className="w-full ifx-input-text"
                    value={commVars[0].label}
                    onChange={(e) =>
                        setCommVars([{ ...commVars[0], label: e.target.value }])
                    }
                    />
                </div>
            ) : (commVars.map((cv, i) => (
                    <div className="acd-grid cv-two-cols" key={i}>

                        <InputText
                            placeholder={`Option ${i + 1}`}
                            className="ifx-input-text"
                            value={cv.label}
                            onChange={(e) =>
                            setCommVars((arr) => {
                                const copy = [...arr];
                                copy[i] = { ...copy[i], label: e.target.value };
                                return copy;
                            })
                            }
                        />

                
                        <InputText
                            placeholder="e.g. Device1.Datapoint2"
                            className="ifx-input-text"
                            value={cv.value}
                            onChange={(e) =>
                            setCommVars((arr) => {
                                const copy = [...arr];
                                copy[i] = { ...copy[i], value: e.target.value };
                                return copy;
                            })
                            }
                        />


                        <Button
                            className="remove-btn-live-custom-data"
                            onClick={() =>
                            setCommVars((arr) => {
                                const next = arr.filter((_, idx) => idx !== i);
                                return next.length === 0 ? [{ label: '', value: '' }] : next;
                            })
                            }
                        >
                            <img src="/button_icons/cancel-circle.svg" alt="Remove" />
                        </Button>
                    </div>
                ))
            )}

            <div className="acd-grid">
                <div className="col">
                    <label>Accuracy</label>
                    <Dropdown
                        value={accuracy}
                        options={ACCURACY_OPT}
                        placeholder="Select or Enter"
                        filter
                        className="ifx-dropdown-with-icon"
                        onChange={(e) => setAccuracy(e.value)}
                    />
                </div>

                <div className="col">
                    <label>Unit</label>
                    <Dropdown
                        value={unit}
                        options={unitOptions}
                        placeholder="Select or Enter"
                        filter
                        className="ifx-dropdown-with-icon"
                        onChange={(e) => setUnit(e.value)}
                    />
                </div>
            </div>
        </Dialog>
    );
}
