import { useRouter } from "next/router";
import Image from "next/image";
import { Button } from "primereact/button";
import { useState } from "react";

interface AuthHeaderProps {
    headerText: React.ReactNode;
}

export default function AuthHeader({ headerText }: AuthHeaderProps) {
    const router = useRouter();
    const [dropdownVisible, setDropdownVisible] = useState(false);

    const handleLocalization = async (lang: string) => {
        await router.push(router.asPath, undefined, { locale: lang });
        setDropdownVisible(false);
    };

    return (
        <div className="auth_header">
            <img
                src="/sidebar/logo_expanded.svg"
                alt="Ifric logo"
                height={40}
                width={216}
                onClick={() => router.push("https://www.industryfusion-x.org/")}
                style={{ cursor: "pointer" }}
            />
            <div className="auth_localization_wrapper">
                {headerText} 
                <div className="auth_localization_widget">
                    <Button className="auth_localization_trigger" onClick={() => setDropdownVisible(!dropdownVisible)}>
                        <img src="/globe_icon.svg" alt="Localization" height={18} width={18} />
                        <img src="/down_arrow_small.svg" alt="Localization" height={18} width={18} className={`auth_localization_arrow ${dropdownVisible ? 'current' : ''}`} />
                    </Button>
                    <nav className={`auth_localization_panel ${dropdownVisible ? 'current' : ''}`}>
                        <button
                            className={`auth_localization_btn ${router.locale === 'en' ? 'current' : ''}`}
                            onClick={() => handleLocalization('en')}>
                            English
                        </button>
                        <button
                            className={`auth_localization_btn ${router.locale === 'de' ? 'current' : ''}`}
                            onClick={() => handleLocalization('de')}>
                            Deutsch
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
}
