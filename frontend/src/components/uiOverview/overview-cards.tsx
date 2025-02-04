import "@/styles/ui-overview/overview-card.css"

const OverviewCards = () => {
  return (
    <>
    <div className="overview-card-container">
      <div className='overview-card'>
        <div>
            <img src="/ui-overview-cards/all-products.svg" alt="all-products" />
            <p></p>
        </div>
        <h3>All Products</h3>
        <p>1.872 Products</p>
      </div>  
      <div className='overview-card'>
        <div>
            <img src="/ui-overview-cards/certified.svg" alt="all-products" />
            <p>82.16%</p>
        </div>
        <h3>Certified Products</h3>
        <p>1.538 Products</p>
      </div>
      <div className='overview-card'>
        <div>
            <img src="/ui-overview-cards/uncertified.svg" alt="all-products" />
            <p>17.84%</p>
        </div>
        <h3>Uncertified Products</h3>
        <p>334 Products</p>
      </div>
    </div>
    <div className="overview-card-container">
      <div className='overview-card'>
        <div>
            <img src="/ui-overview-cards/warnings.svg" alt="all-products" />
            <p></p>
        </div>
        <h3>Warnings</h3>
        <p>62 Products</p>
      </div>  
      <div className='overview-card'>
        <div>
            <img src="/ui-overview-cards/printed.svg" alt="all-products" />
            <p>53.31%</p>
        </div>
        <h3>Printed QR Codes</h3>
        <p>998 Products</p>
      </div>
      <div className='overview-card'>
        <div>
            <img src="/ui-overview-cards/unprinted.svg" alt="all-products" />
            <p>46.69%</p>
        </div>
        <h3>Unprinted QR Codes</h3>
        <p>874 Products</p>
      </div>
    </div>
    </>
  )
}

export default OverviewCards;