import Image from "next/image";

const handleRoute = () => {
    window.open('https://platform.ifric.org/', '_blank');
}


export default function DataBanner() {
    return (
        <div className="edit_profile_banner">
            <div>Your data are being fetched from IFRIC</div>
            <button className="edit_profile_button" onClick={handleRoute}>
                <div>Manage IFRIC Account</div>
                <Image src="/settings/open_new_window.svg" alt="Open new window" width={16} height={16} />
            </button>
        </div>
    )
}