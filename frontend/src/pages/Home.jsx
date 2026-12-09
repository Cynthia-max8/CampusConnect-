
function Home() {
  return (
    <div className="container py-5">
      <div className="p-5 mb-4 bg-light rounded-3">
        <h1 className="display-4 fw-bold">
          Discover Opportunities. Build Your Future.
        </h1>

        <p className="fs-5 mt-3">
          CampusConnect connects students with internships,
          scholarships, attachments and career opportunities.
        </p>

        <a href="/opportunities" className="btn btn-primary btn-lg mt-3">
          Explore Opportunities
        </a>
      </div>

      <h2 className="text-center mb-4">What You Can Find</h2>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card h-100 p-3">
            <h4>Internships</h4>
            <p>Gain practical experience and develop your skills.</p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100 p-3">
            <h4>Scholarships</h4>
            <p>Discover opportunities to support your education.</p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100 p-3">
            <h4>Attachments</h4>
            <p>Find opportunities to gain industry experience.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
