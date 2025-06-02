import "../../styles/dashboardcards.css";

type DashboardCardProps = {
  imgSrc?: string;
  heading: string;
  content: string;
  onClick?: () => void;
  backgroundColor?: string;
  buttons?: {
    label: string;
    onClick?: () => void;
    style?: React.CSSProperties;
    iconSrc?: string;
  }[];
};

const DashboardCard: React.FC<DashboardCardProps> = ({
  heading,
  content,
  imgSrc,
  onClick,
  backgroundColor = "#f5f9ff",
  buttons = [],
}) => {
  return (
    <div
      onClick={onClick}
      className="dashboard-card"
      style={{ backgroundColor }}
    >
      <div className="dashboard-card-header">
        {imgSrc && (
          <div className="dashboard-card-icon-wrapper">
            <img
              src={imgSrc}
              alt="card icon"
              className="dashboard-card-icon"
            />
          </div>
        )}
        <h2 className="dashboard-card-title">{heading}</h2>
      </div>

      <p className="dashboard-card-description">{content}</p>

      <div className="dashboard-card-buttons">
        {buttons.map((btn, idx) => (
          <button
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              btn.onClick?.();
            }}
            className="dashboard-card-button"
            style={btn.style}
          >
            {btn.iconSrc && (
              <img
                src={btn.iconSrc}
                alt=""
                className="dashboard-card-button-icon"
              />
            )}
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DashboardCard;
