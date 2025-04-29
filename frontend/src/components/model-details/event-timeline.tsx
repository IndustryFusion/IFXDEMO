import Image from "next/image";
import { Timeline } from "primereact/timeline";
import "../../styles/asset-series-details.css";
import { useEffect, useRef, useState } from "react";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import axios from 'axios';
import { fetchLogByModel } from "@/utility/asset-series";
import LoadingScreen from "@/components/loader/block-ui-loader";

interface EventProps {
    productName: string
}
export default function EventTimeline({productName}: EventProps) {

    const batchCreateIcon = "/model-details/timeline_batch_create.svg";
    const updateIcon = "/model-details/timeline_update.svg";
    const errorIcon = "/model-details/timeline_error.svg";
    const modelCreateIcon = "/model-details/timeline_model_create.svg";
    const printIcon = "/model-details/timeline_print.svg";
    const qrIcon = "/model-details/timeline_qr.svg";
    const deleteIcon = "/model-details/timeline_delete.svg";
    const toast = useRef<Toast>(null);
    const [count, setCount] = useState<number>(20);
    const [loading,setLoading] = useState<boolean>(false);
    const scrollableDivRef = useRef<HTMLDivElement>(null);
    const [initalLoad, setInitialLoad] = useState<boolean>(false);
    const [groupedEvents, setGroupedEvents] = useState<Record<string,any>[]>([]);
    const [currentScrollHeight, setCurrentScrollHeight] = useState<number | undefined>(0);
    const [logData, setLogData] = useState<Record<string,any>[]>([]);
    const hasFetchedRef = useRef<boolean>(false);

    const formatDate = (value: string | Date) => {
        if (!value) return { time: "", date: "" };

        const date = new Date(value);

        if (isNaN(date.getTime())) return { time: "", date: "" };

        const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
        const formattedDate = date.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });

        return { time, date: formattedDate };
    };

    const groupEventsByDate = () => {
        if (!scrollableDivRef.current) return;
        const container = scrollableDivRef.current;
        const dateSpecificLogs: Record<string, any[]> = {};
    
        logData.forEach((event) => {
            if (!event.started_at) return;
    
            const date = new Date(event.started_at).toLocaleDateString("en-GB");
            if (!dateSpecificLogs[date]) {
                dateSpecificLogs[date] = [];
            }
            dateSpecificLogs[date].push(event);
        });
        
        const groupedData = Object.entries(dateSpecificLogs)
            .map(([date, events]) => ({
                date,
                events: events.sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())
            }));
    
        setGroupedEvents(groupedData);
    };
    
    const renderEventItem = (event: any) => {
        const eventCRUD = event.crud_mode === "create" ? "Created" : event.crud_mode === "update" ? "Updated" : event.crud_mode === "delete" ? "Deleted" : event.crud_mode === "permanent delete" ? "Permanently Deleted" : event.crud_mode;
        const eventType = event.import_mode === "MO" ? "Product Model" : event.import_mode === "Single" ? "Product" : event.import_mode;
        const eventIcon = () => {
            switch (eventCRUD) {
                case "Created":
                    return eventType === "Product Model" ? modelCreateIcon : eventType === "Product" ? modelCreateIcon : batchCreateIcon;

                case "Updated":
                    return updateIcon;

                case "Deleted":
                    return deleteIcon;

                case "Permanently Deleted":
                    return deleteIcon;

                default:
                    return "";
            }
        };

        return (
            <div className="model_detail_event_card" key={event.id}>
                <div className="event_time_text">
                    {formatDate(event.started_at).time}
                </div>
                <div className="event_image_wrapper">
                    <Image src={eventIcon()} width={18} height={18} alt={event.crud_mode + "icon"}></Image>
                </div>
                <div className="event_details_wrapper">
                    <div className="event_action">
                        <div>{`${eventType} ${eventCRUD}`}</div>
                    </div>
                    <div className="event_metafield">by <span className="event_author">{event.user_email}</span> <span className="event_date">{formatDate(event.started_at).date}</span></div>
                </div>
            </div>
        )
    }

    const eventMarker = (event: any) => {
        const eventIcon = event.crud_mode === "" ? "" : "";
        return (
            <></>
        )
    }

    const fetchLogs = async () => {
        try {
            if(!logData.length) {
                setLoading(true);
            }
            const response = await fetchLogByModel(productName, count);
            console.log("response here is in event logs", response);
            
            setLogData((prev) => ([...prev, ...response])); 
        } catch(error: any) {
            if (axios.isAxiosError(error) && error.response) {
                showToast(toast, "error", "Error", error.response.data.message);
            } else {
                showToast(toast, "error", "Error", "Failed to unArchive selected assets");
            }
        } finally {
            setLoading(false);
        }
    }

    const handleScroll = () => {
        const scrollableDiv = scrollableDivRef.current;
        if(scrollableDiv) {
            const scrollHeight = scrollableDiv.scrollHeight;
            const scrollTop = scrollableDiv.scrollTop;
            const halfway = scrollHeight / 2;
            
            if(scrollableDiv && scrollTop >= halfway && !loading && !hasFetchedRef.current) {
                setCount((prev) => (prev + 10));
                hasFetchedRef.current = true;
            }

            // Reset if scrollTop goes above halfway again
            if (scrollTop < halfway) {
                hasFetchedRef.current = false;
            }
        }
    };

    useEffect(() => {
        fetchLogs();
    },[count])

    useEffect(() => {
        groupEventsByDate();
    }, [logData])

    useEffect(() => {
        const scrollableDiv = scrollableDivRef.current;
        if (scrollableDiv && !initalLoad) {
            scrollableDiv.addEventListener('scroll', handleScroll);
            if(groupedEvents.length) {
                setInitialLoad(true);
            }
        }
    }, [scrollableDivRef.current, groupedEvents]);

    const customizedContent = (item: any) => {
        return (
            <div>
            <div className="grouped_events_date">{item.date}</div>
            {item.events.map((event: any) => renderEventItem(event))}
        </div>
        );
    };

    return (
        <>
            <div className="model_detail_events_header">
                <div className="model_details_tab_panel_title">
                    <Image src="/model-details/events_tab_icon.svg" width={32} height={32} alt="calendar icon" />
                    <div>Event History</div>
                </div>
                <button className="global-button is-link">
                    <Image src="/model-details/event_logs_icon.svg" width={16} height={16} alt="calendar icon" />
                    <div>See complete Event Log</div>
                </button>
            </div>
            <div ref={scrollableDivRef} className="model_detail_events_content">
                <div className="model_detail_events_panel">
                    { loading ? <LoadingScreen /> : 
                        <Timeline
                        value={groupedEvents}
                        align="left"
                        className="events_timeline"
                        marker={eventMarker}
                        content={customizedContent}
                        />
                    }
                </div>
            </div>
        </>

    )
}