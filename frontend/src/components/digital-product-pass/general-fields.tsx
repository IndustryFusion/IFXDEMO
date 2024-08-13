// 
// Copyright (c) 2024 IB Systems GmbH 
// 
// Licensed under the Apache License, Version 2.0 (the "License"); 
// you may not use this file except in compliance with the License. 
// You may obtain a copy of the License at 
// 
//   http://www.apache.org/licenses/LICENSE-2.0 
// 
// Unless required by applicable law or agreed to in writing, software 
// distributed under the License is distributed on an "AS IS" BASIS, 
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. 
// See the License for the specific language governing permissions and 
// limitations under the License. 
// 

import React, {useEffect,useState} from 'react';
import { useRouter } from 'next/router';
import { getGeneralDataSchema } from '@/utility/asset';
import { FilteredGeneralDataSchema } from '@/interfaces/schema-general';

const GeneralFields: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [generalData, setGeneralData] = useState<FilteredGeneralDataSchema | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandValue, setExpandValue] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (id) {
      getGeneralDataSchema(id as string)
        .then((data) => {
          setGeneralData(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching general data schema:', error);
          setLoading(false);
        });
    }
  }, [id]);

  const toggleExpansion = (key: string) => {
    setExpandValue((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));
  };

  if (loading) {
    return <div>No Results Found...</div>;
  }

  return (
    <div>
      {generalData ? (
        <div>
          {Object.entries(generalData).map(([key, value], index) => {
            const isExpanded = expandValue[key] || false;
            const shouldCollapse = typeof value === 'string' && value.length > 21;

            return (
              <div
                key={key}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px',
                  backgroundColor: index % 2 === 0 ? '#e2e5e685' : 'white',
                  alignItems: 'center',
                  wordBreak: 'break-word', 
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <span>{key}:</span>
                  {shouldCollapse && (
                    <button
                      onClick={() => toggleExpansion(key)}
                      style={{
                        marginLeft: '10px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {isExpanded ? (
                        <i className="pi pi-angle-up"></i>
                      ) : (
                        <i className="pi pi-angle-down"></i>
                      )}
                    </button>
                  )}
                </div>
                <span style={{ maxWidth: '70%', whiteSpace: isExpanded ? 'normal' : 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {isExpanded || !shouldCollapse ? value : (value as string).slice(0, 21) + '...'}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div>No general data schema available</div>
      )}
    </div>
  );
};

export default GeneralFields;