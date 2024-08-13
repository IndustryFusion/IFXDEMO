import "../../styles/dashboard.css"

type DashboardCardProps={
    imgSrc?:any,
    heading:string,
    content:string,
    onClick?:any
}

const DashboardCard:React.FC<DashboardCardProps> =({heading,content,imgSrc, onClick})=>{
    return(
        <>
        <div className="dashboard-card-container" onClick={onClick}>
            <div className="flex align-items-center ">
                <img src={imgSrc} alt="card-image-icon" className="card-image-icon" />
                <div>
                    <h2 className="dashboard-card-heading">{heading}</h2>
                    <p className="dashboard-card-body">{content}</p>
                </div>
            </div>
        </div>
        </>
    )
}

export default DashboardCard;