import { Calendar } from "primereact/calendar";
import "../../styles/form-fields/custom-date-picker.css";

type dateElementProps={
    id: string;
    placeholder: string;
    value: Date | null;
    minDate: Date;
    maxDate: Date;
    onChange: (value: Date | null) => void;
}
export default function DateElement ({id, placeholder, value, minDate, maxDate, onChange} : dateElementProps){

    const handleDateChange = (e: any) => {
        onChange(e.target.value);
    };
    return (
        <div className="custom_input_wrapper"><Calendar className="custom_calendar" placeholder={placeholder} panelClassName="custom_calendar_panel" minDate={minDate} maxDate={maxDate} id={id} value={value} onChange={(handleDateChange)} /></div>
    )
}