import '../../styles/pdt-form/view-live-data-section.css'

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Tooltip } from 'primereact/tooltip';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import * as SafeUnits from 'safe-units';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { Dialog } from 'primereact/dialog';
import "@/styles/pdt-form/live-data-section.css";
import AddCustomDataPointDialog from './live-data-add-data-point';
import { getAccessGroup } from "@/utility/indexed-db";
import { createCustomProperties, updateCustomProperties, deleteCustomProperties } from '@/utility/templates';
import { PropertiesType } from '../render-field/render-card';
import { useRouter } from "next/router";
import { Panel } from 'primereact/panel';
import InfoElement from '../form-fields/info';
import Image from 'next/image';

type SingleRow = { spType: string; spIndex: string; spText: string };
type MultiRow = { label: string; value: string };

const SAFE_UNIT_SYMBOLS: string[] = (() => {
    const symbols = new Set<string>();
    const collect = (obj: unknown): void => {
        Object.values(obj as Record<string, unknown>).forEach(v => {
            if (v && typeof v === 'object') {
                if ('symbol' in v && typeof (v as any).symbol === 'string') {
                    symbols.add((v as any).symbol);
                } else {
                    collect(v);
                }
            }
        });
    };
    collect(SafeUnits);
    return Array.from(symbols).sort();
})();

const FUNCTION_TOPICS = [
    { key: 'Eqaas', label: 'Eqaas' },
    { key: 'Production Sharing', label: 'Production Sharing' },
    { key: 'Predictive Maintenance', label: 'Predictive Maintenance' }
] as const;

const DATA_TYPE_OPTIONS = [
    { label: 'Literal', value: 'literal' },
    { label: 'Array', value: 'array' },
    { label: 'JSON', value: 'json' },
    { label: 'Binary', value: 'binary' }
];

function bindingMeta(protocol?: string | string[]) {
    const proto = Array.isArray(protocol) ? protocol[0] : protocol ?? '';
    switch (proto.toLowerCase()) {
        case 'opc-ua': return { header: 'Node ID', tip: 'e.g. ns=2;s=Device/Status/Speed' };
        case 'mqtt': return { header: 'Topic', tip: 'e.g. plant1/boiler1/pressure' };
        case 'modbus': return { header: 'Register Address', tip: 'e.g. 40001 or [FC=3, Addr=100]' };
        case 'http': return { header: 'Data Point Path', tip: 'e.g. GET /api/status?id=1' };
        default: return { header: 'Data Point Path', tip: 'Choose connectivity protocol first' };
    }
}

interface LiveDataSectionProps {
    schema: any;
    setSchema: any;
    formData: Record<string, any>;
    setFormData: (v: React.SetStateAction<Record<string, any>>) => void;
    toast: any;
    templates: Record<string, any>[];

}

const ViewLiveDataSection: React.FC<LiveDataSectionProps> = ({ schema, formData, toast, templates }) => {
    const [customProps, setCustomProps] = useState<Record<string, any>>({});
    const [props, setProps] = useState<Record<string, any>>({});
    const allKeys = Object.keys(props);
    const [editorOpen, setEditorOpen] = useState(false);
    const [editCustomRow, setEditCustomRow] = useState<{
        topic: string;
        key: string;
    } | null>(null);
    const [initialData, setInitialData] = useState<{
        dataName: string;
        dataType: string | null;
        dataDescription: string;
        singleRows: SingleRow[];
        multiRows: MultiRow[];
        accuracy: number;
        unit: string | null;
        defaultModelValue: string;
    } | null>(null);
    const [editKey, setEditKey] = useState<string | null>(null);
    const [editHtml, setEditHtml] = useState<string>('');
    const quillContainerRef = useRef<HTMLDivElement | null>(null);
    const quillInstanceRef = useRef<Quill | null>(null);
    const [addDlgVisible, setAddDlgVisible] = useState(false);
    const [dlgTopic, setDlgTopic] = useState<string | null>(null);
    const router = useRouter();
    const readOnly = true;
    const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({});



    useEffect(() => {
        setProps({ ...(schema?.properties ?? {}), ...customProps });
    }, [schema, customProps]);

    function buildLiveDataPayload(
        props: Record<string, any>,
        formData: Record<string, any>
    ) {

        const payload: Record<string, any[]> = {};
        FUNCTION_TOPICS.forEach(t => (payload[t.key] = []));

        Object.keys(props).forEach(key => {
            const row = formData[key];
            if (!row) return;


            let ft = props[key]?.functionTopic;
            const topics: string[] = Array.isArray(ft)
                ? ft
                : typeof ft === 'string'
                    ? [ft]
                    : [];

            topics.forEach(tp => {
                if (payload[tp]) {
                    payload[tp].push({
                        propertyKey: key,
                        dataType: row.dataType,
                        bindingPoint: row.bindingPoint,
                        accuracy: row.accuracy,
                        conversionUnit: row.customUnit,
                        expressionHtml: row.expressionHtml ?? ''
                    });
                }
            });
        });

        return payload;
    }

    const unitOptions = useMemo(() => {
        const schemaUnits = allKeys
            .map(k => props[k]?.unit)
            .filter((u): u is string => typeof u === 'string' && u.trim() !== '');
        return Array.from(new Set([...schemaUnits, ...SAFE_UNIT_SYMBOLS]))
            .sort()
            .map(u => ({ label: u, value: u }));
    }, [schema]);

    const protocolChoice = formData['asset_communication_protocol'] as string | undefined;
    const { header: bindingHeader, tip: bindingTip } = bindingMeta(protocolChoice);

    const dynamicTopics = useMemo(() => {
        const topics = new Set<string>();
        Object.keys(props).forEach(k => {
            const ft = props[k]?.functionTopic;
            if (Array.isArray(ft)) ft.forEach(t => topics.add(t));
            else if (typeof ft === 'string') topics.add(ft);
        });
        return Array.from(topics);
    }, [props]);

    const topicsMap = useMemo(() => {
        const map: Record<string, string[]> = {};
        dynamicTopics.forEach(t => (map[t] = []));
        Object.keys(props).forEach(k => {
            const seg = props[k]?.segment;
            if (seg !== 'realtime') return;
            const fts = Array.isArray(props[k].functionTopic)
                ? props[k].functionTopic
                : typeof props[k].functionTopic === 'string'
                    ? [props[k].functionTopic]
                    : [];
            fts.forEach(tp => {
                if (map[tp]) map[tp].push(k);
            });
        });
        return map;
    }, [props, dynamicTopics]);

    const renderTable = (topic: string) => {
        const rows = topicsMap[topic];
        if (rows.length === 0) return null;

        const valueList = rows.map(k => ({
            key: k,
            row: formData?.[k] ?? {}
        }));

        return (
            <div className="live-data-table" key={topic}>
                <h3 className="funtion-topic" id={`${topic}-binding`}>
                    Function Topic:
                    <div className="topic-name">{topic}</div>
                    <img
                        src="/button_icons/information-circle-grey.svg"
                        alt="info"
                        className="topic-outside-icon"
                    />
                </h3>

                <DataTable value={valueList} className="p-datatable-sm">
                    <Column
                        header="Data Name"
                        body={(d) => {
                            const isCustom = !!props[d.key]?.isCustom;
                            const title = props[d.key]?.title ?? d.key;
                            const iconSrc = isCustom
                                ? '/button_icons/Group-grey.svg'
                                : '/button_icons/Group-blue.svg';
                            return (
                                <div className="data-name-cell">
                                    <img src={iconSrc} alt="group-icon" className="cell-icon" />
                                    <InputText
                                        value={title}
                                        readOnly
                                        className="ifx-input-text"
                                    />
                                </div>
                            );
                        }}
                    />
                    <Column header="Data Type" body={(d) => (
                        <Dropdown value={d.row.dataType ?? 'literal'} options={DATA_TYPE_OPTIONS}
                            onChange={e => updateField(d.key, { dataType: e.value })}
                            className="ifx-dropdown-with-icon" panelClassName='global_dropdown_panel'
                            disabled={readOnly}
                        />
                    )} />
                    <Column
                        headerStyle={{ width: '50%' }}
                        header={bindingHeader}
                        body={d => {
                            const bpTemplate = formData?.[d.key]?.bindingPoint || props[d.key]?.bindingPoint;

                            // ── multi‐path 
                            if (Array.isArray(bpTemplate) && bpTemplate.length) {
                                return (
                                    <div className="binding-list">
                                        {bpTemplate.map((pt, idx) => {

                                            // ── read initial values ─────────────────────────────
                                            const normPath = pt.path === 'null' ? '' : pt.path;
                                            const normMap = pt.map === 'null' ? '' : pt.map;

                                            const savedPath = (formData?.[d.key]?.bindingPoint ?? {}).path ?? normPath;
                                            const savedMap = (formData?.[d.key]?.bindingPoint ?? {}).map ?? normMap;

                                            return (
                                                <div key={idx} className="binding-row">

                                                    <InputText value={pt.state} readOnly className="ifx-binding-pill w-full" tooltip={pt?.state?.length > 4 ? pt.state : undefined} tooltipOptions={{ position: 'top' }} />

                                                    {/* path */}
                                                    <InputText
                                                        value={savedPath}
                                                        placeholder="e.g. ns=4;i=32 or /topic/temperature"
                                                        className="ifx-binding-pill w-full"
                                                        readOnly={readOnly}
                                                        onChange={e => {
                                                            const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                                                            const updatedPoints = currentPaths.map((item, i) => {
                                                                if (i === idx) {
                                                                    return {
                                                                        ...item,
                                                                        path: e.target.value,
                                                                    };
                                                                }
                                                                return item;
                                                            });

                                                            updateField(d.key, {
                                                                bindingPoint: updatedPoints,
                                                            });
                                                        }}
                                                        tooltip={savedPath?.length > 4 ? savedPath : undefined} tooltipOptions={{ position: 'top' }}
                                                    />

                                                    {/* map */}
                                                    {(pt.map !== "null") && <InputText
                                                        value={savedMap}
                                                        placeholder="Value Map"
                                                        className="ifx-binding-pill w-full"
                                                        readOnly={readOnly}
                                                        onChange={e => {
                                                            const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                                                            const updatedPoints = currentPaths.map((item, i) => {
                                                                if (i === idx) {
                                                                    return {
                                                                        ...item,
                                                                        map: e.target.value,
                                                                    };
                                                                }
                                                                return item;
                                                            });

                                                            updateField(d.key, {
                                                                bindingPoint: updatedPoints,
                                                            });
                                                        }}
                                                        tooltip={savedMap?.length > 4 ? savedMap : undefined} tooltipOptions={{ position: 'top' }}
                                                    />}
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            } else if (typeof bpTemplate === "object") {
                                return (
                                    <div className="binding-row">
                                        <InputText value={bpTemplate.state} readOnly className="ifx-binding-pill w-full" tooltip={bpTemplate.state && bpTemplate.state.length > 4 ? bpTemplate.state : undefined} tooltipOptions={{ position: 'top' }} />

                                        {/* path */}
                                        <InputText
                                            value={bpTemplate.path}
                                            placeholder="e.g ns=4;i=32 or /topic/temperature"
                                            className="ifx-binding-pill w-full"
                                            readOnly={readOnly}
                                            onChange={e =>
                                                updateField(d.key, {
                                                    bindingPoint: {
                                                        ...bpTemplate,
                                                        path: e.target.value
                                                    }
                                                })
                                            }
                                            tooltip={bpTemplate.path && bpTemplate.path.length > 4 ? bpTemplate.path : undefined} tooltipOptions={{ position: 'top' }}
                                        />

                                        {/* map */}
                                        <InputText
                                            value={bpTemplate.map}
                                            placeholder="Value Map"
                                            className="ifx-binding-pill w-full"
                                            readOnly={readOnly}
                                            onChange={e =>
                                                updateField(d.key, {
                                                    bindingPoint: {
                                                        ...bpTemplate,
                                                        map: e.target.value
                                                    }
                                                })
                                            }
                                            tooltip={bpTemplate.map && bpTemplate.map.length > 4 ? bpTemplate.map : undefined} tooltipOptions={{ position: 'top' }}
                                        />
                                    </div>
                                );
                            } else if (bpTemplate === null || bpTemplate === "null" || typeof bpTemplate === "string") {
                                return (
                                    <div className="single-binding-row flex gap-2">
                                        <InputText
                                            value={bpTemplate && bpTemplate !== "null" ? bpTemplate : ''}
                                            placeholder="e.g ns=4;i=32 or /topic/temperature"
                                            className="ifx-input-text w-full"
                                            readOnly={readOnly}
                                            onChange={e =>
                                                updateField(d.key, { bindingPoint: e.target.value })
                                            }
                                            tooltip={bpTemplate && bpTemplate.length > 4 ? bpTemplate : undefined} tooltipOptions={{ position: 'top' }}
                                        />
                                    </div>
                                );
                            } else if (typeof bpTemplate === "string") {
                                return (
                                    <InputText
                                        value={bpTemplate}
                                        placeholder={'e.g ns=4;i=32 or /topic/temperature'}
                                        className="ifx-input-text w-full"
                                        readOnly={readOnly}
                                        onChange={e =>
                                            updateField(d.key, { bindingPoint: e.target.value })
                                        }
                                        tooltip={bpTemplate && bpTemplate.length > 4 ? bpTemplate : undefined} tooltipOptions={{ position: 'top' }}
                                    />
                                );
                            } else {
                                return (
                                    <InputText
                                        value={d.row.bindingPoint ?? ''}
                                        placeholder={d.row.bindingPoint ? undefined : 'e.g ns=4;i=32 or /topic/temperature'}
                                        className="ifx-input-text w-full"
                                        readOnly={readOnly}
                                        onChange={e =>
                                            updateField(d.key, { bindingPoint: e.target.value })
                                        }
                                    />
                                );
                            }
                        }}
                    />
                    <Column header="Accuracy" body={(d) => (
                        <InputNumber value={d.row.accuracy ?? props[d.key]?.accuracy ?? 0} mode="decimal" minFractionDigits={0} maxFractionDigits={2}
                            onValueChange={(e) =>
                                updateField(d.key, { accuracy: e.value ?? 0 })
                            }
                            readOnly={readOnly}
                            inputStyle={{ maxWidth: '70px' }}
                            inputClassName="ifx-input-number" />
                    )} />
                    <Column header="Unit" body={(d) => (

                        <Dropdown value={d.row.unit ?? props[d.key]?.unit ?? ''} options={unitOptions} editable
                            onChange={(e) =>
                                updateField(d.key, { unit: e.value })
                            }
                            className="ifx-dropdown-with-icon" filter
                            panelClassName='global_dropdown_panel'
                            disabled={readOnly}
                            style={{ minWidth: '110px' }}
                        />
                    )} />
                    <Column
                        headerStyle={{ width: '3em' }}
                        body={d => {
                            const hasExpression = !!formData?.[d.key]?.expressionHtml?.trim();
                            const isCustom = !!props[d.key]?.isCustom;
                            const iconSrc = !hasExpression
                                ? '/button_icons/math-grey.svg'
                                : '/button_icons/math-blue.svg';
                            const iconClass = isCustom
                                ? 'cell-icon-code-large'
                                : 'cell-icon-code-small';

                            return (
                                <span className='math-icon-background'>
                                    <img
                                        src={iconSrc}
                                        alt="math-icon"
                                        className={iconClass}
                                    />
                                </span>
                            );
                        }}
                    />
                </DataTable>
            </div>
        );
    };

    const onOpenEditor = (topic: string, key: string) => {
        setEditKey(`${topic}::${key}`);
        const current = formData?.[key]?.expressionHtml ?? '';
        setEditHtml(current);
        setEditorOpen(true);
    };

    const dpcHeader = (
        <div className="dpc-header">
            <span>Data Point Configuration</span>
            <img
                src="/button_icons/checkmark-circle-02.svg"
                alt="Verified"
                className="checkmark-icon-connectivity"
            />
        </div>
    );
    const handleDialogShow = () => {
        if (quillContainerRef.current && !quillInstanceRef.current) {
            const quill = new Quill(quillContainerRef.current, {
                theme: 'snow',
                modules: { toolbar: false }
            });
            quillInstanceRef.current = quill;
            quill.on('text-change', () =>
                setEditHtml(quill.root.innerHTML)
            );
            quill.keyboard.addBinding(
                { key: 13, format: ['code-block'] },
                (range) => {
                    quill.insertText(range.index, '\n', Quill.sources.USER);
                    quill.setSelection(range.index + 1, Quill.sources.SILENT);
                }
            );
        }
        quillInstanceRef.current!.root.innerHTML = editHtml || '';
        quillInstanceRef.current!.format('code-block', true);
        quillInstanceRef.current!.focus();
        quillInstanceRef.current!.enable(false);
    };

    const handleDialogHide = () => {
        setEditorOpen(false);
        if (quillInstanceRef.current) {
            quillInstanceRef.current.off('text-change');
            quillInstanceRef.current = null;
        }
    };

    const handleToggle = (topic: string) => {
        setOpenPanels(prev => ({
            ...prev,
            [topic]: !prev[topic]
        }));
    };

    const renderCards = (topic: string) => {
        const isOpen = openPanels[topic] || false;
        const rows = topicsMap[topic];
        if (rows.length === 0) return null;

        const valueList = rows.map(k => ({
            key: k,
            row: formData?.[k] ?? {}
        }));

        const headerTemplate = () => (
            <div className="flex align-items-center justify-content-between" onClick={() => handleToggle(topic)}>
                <div className='flex align-items-center gap-2'>
                    <h3 className="funtion-topic">
                        Function Topic:
                    </h3>
                    <div className="topic-name">{topic}</div>
                    <InfoElement position='top' content={bindingTip} />
                </div>
                <button
                    className="custom-expand-button"
                    type="button"
                    aria-expanded={isOpen}
                >
                    <img
                        src="/render-form/form_panel_icon.svg"
                        alt={isOpen ? "Collapse" : "Expand"}
                        className={`custom-expand-icon ${isOpen ? 'rotate-180' : ''}`}
                    />
                </button>
            </div>
        );

        const renderBindingPointValue = (value: any): React.ReactNode => {
            const renderItem = (item: any, idx: number) => {
                const state = item?.state === 'null' || !item?.state ? '--' : item.state;
                const path = item?.path === 'null' || !item?.path ? '--' : item.path;
                const map = item?.map === 'null' || !item?.map ? '--' : item.map;

                return (
                    <div key={idx} className="livedata_panel_value_cell_row">
                        <div className='flex align-items-center gap-2'><span>State:</span> <span className='livedata_panel_value_cell_data'>{state}</span></div>
                        <div className='flex align-items-center gap-2'><span>Path:</span> <span className='livedata_panel_value_cell_data'>{path}</span></div>
                        <div className='flex align-items-center gap-2'><span>Map:</span> <span className='livedata_panel_value_cell_data'>{map}</span></div>
                    </div>
                );
            };

            if (Array.isArray(value)) {
                return value.map((v, idx) => renderItem(v, idx));
            } else if (typeof value === 'object' && value !== null) {
                return renderItem(value, 0);
            } else if (typeof value === 'string' && value !== 'null') {
                return (
                    <div className="livedata_panel_value_cell_data">
                        {value}
                    </div>
                );
            } else {
                return (
                    <div className="livedata_panel_value_cell_data">
                        --
                    </div>
                );
            }
        };


        return (
            <Panel
                key={topic}
                headerTemplate={headerTemplate}
                toggleable
                collapsed={!isOpen}
                onToggle={(e) => handleToggle(topic)}
                className="view_livedata_panel"
            >
                <div className="view_livedata_panel_content">
                    {valueList.map((d) => {
                        const isCustom = !!props[d.key]?.isCustom;
                        const title = props[d.key]?.title ?? d.key;
                        const hasExpression = !!formData?.[d.key]?.expressionHtml?.trim();
                        const iconSrc = !hasExpression
                            ? '/button_icons/math-grey.svg'
                            : '/button_icons/math-blue.svg';
                        const iconClass = isCustom
                            ? 'cell-icon-code-large'
                            : 'cell-icon-code-small';
                        const bpTemplate = formData?.[d.key]?.bindingPoint || props[d.key]?.bindingPoint;

                        return (
                            <div className="view_livedata_panel_card">
                                <div className="view_livedata_panel_card_header">
                                    <div className={`live_status_dot ${isCustom ? 'is_grey' : ''}`}></div>
                                    <div>{title}</div>
                                </div>
                                <div className="view_livedata_panel_value_grid">
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                            Data Type
                                        </div>
                                        <div className="livedata_panel_value_cell_data">
                                            {d.row.dataType ?? 'literal'}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                            Node ID
                                        </div>
                                        <div className="live_data_value_array">
                                            {renderBindingPointValue(bpTemplate)}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                            Accuracy
                                        </div>
                                        <div className="livedata_panel_value_cell_data">
                                            {d.row.accuracy ?? props[d.key]?.accuracy ?? 0}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                            Unit
                                        </div>
                                        <div className="livedata_panel_value_cell_data">
                                            {d.row.unit && d.row.unit !== 'null'
                                                ? d.row.unit
                                                : props[d.key]?.unit && props[d.key].unit !== 'null'
                                                    ? props[d.key].unit
                                                    : '--'}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>

                                        </div>
                                        <div className='math-icon-background' style={{ width: 'fit-content' }}>
                                            <img
                                                src={iconSrc}
                                                alt="math-icon"
                                                className={iconClass}
                                                onClick={() => onOpenEditor(topic, d.key)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </Panel>
        );
    };

    return (
        <>
            <section className="section-wrapper">
                <h2 className="global-header-with-icon -mb-4">
                    Live Data
                </h2>

                {/* {dynamicTopics.map((topic) => renderTable(topic))} */}
                {dynamicTopics.map((topic) => renderCards(topic))}
                <Tooltip target={`#${FUNCTION_TOPICS.map(t => `${t.key}-binding`).join(', #')}`} content={bindingTip} />
            </section>
            <Dialog
                header={dpcHeader}
                visible={editorOpen}
                footer={null}
                modal
                dismissableMask
                closeOnEscape
                style={{ width: '50vw', height: "50vh" }}
                onShow={handleDialogShow}
                onHide={handleDialogHide}

            >
                <div
                    ref={quillContainerRef}
                    style={{ height: '25vh' }}
                />
            </Dialog>
        </>

    );
};

export default ViewLiveDataSection;
