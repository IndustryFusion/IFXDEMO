import { Calendar } from "primereact/calendar";
import "../../styles/form-fields/custom-date-picker.css";

export default function DateElement (){
    return (
        <div className="custom_input_wrapper"><Calendar className="custom_calendar" placeholder="Select a date"/></div>
    )
}