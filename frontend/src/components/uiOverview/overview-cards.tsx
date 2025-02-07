import "@/styles/ui-overview/overview-card.css"

const OverviewCards = () => {
  return (
    <div className="overview-card-wrapper">
    <div className="overview-card-container">
      <div className='overview-card-active'>
        <div className="flex justify-content-between">
            <img src="/ui-overview-cards/all-products.svg" alt="all-products" />
            <p></p>
        </div>
        <h3 className="overview-card-heading">All Products</h3>
        <p className="overview-card-sub-heading">1.872 Products</p>
      </div>  
      <div className='overview-card'>
        <div className="flex justify-content-between">
            <img src="/ui-overview-cards/certified.svg" alt="all-products" />
            <p className="overview-card-value">82.16%</p>
        </div>
        <h3 className="overview-card-heading">Certified Products</h3>
        <p className="overview-card-sub-heading">1.538 Products</p>
      </div>
      <div className='overview-card'>
        <div className="flex justify-content-between">
            <img src="/ui-overview-cards/uncertified.svg" alt="all-products" />
            <p className="overview-card-value">17.84%</p>
        </div>
        <h3 className="overview-card-heading">Uncertified Products</h3>
        <p className="overview-card-sub-heading">334 Products</p>
      </div>
    </div>
    <div className="overview-card-container">
      <div className='overview-card'>
        <div className="flex justify-content-between">
            <img src="/ui-overview-cards/warnings.svg" alt="all-products" />
            <p></p>
        </div>
        <h3 className="overview-card-heading">Warnings</h3>
        <p className="overview-card-sub-heading">62 Products</p>
      </div>  
      <div className='overview-card'>
        <div className="flex justify-content-between">
            <img src="/ui-overview-cards/printed.svg" alt="all-products" />
            <p className="overview-card-value">53.31%</p>
        </div>
        <h3 className="overview-card-heading">Printed QR Codes</h3>
        <p className="overview-card-sub-heading">998 Products</p>
      </div>
      <div className='overview-card'>
        <div className="flex justify-content-between">
            <img src="/ui-overview-cards/unprinted.svg" alt="all-products" />
            <p className="overview-card-value">46.69%</p>
        </div>
        <h3 className="overview-card-heading">Unprinted QR Codes</h3>
        <p className="overview-card-sub-heading">874 Products</p>
      </div>
    </div>
    </div>
  )
}

export default OverviewCards;