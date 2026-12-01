import { useEffect, useState } from "react";
import "./App.css";

const categories = [
  "Books",
  "Electronics",
  "Sports Equipment",
  "Clothing",
  "Tools",
  "Other",
];

const emptyListing = {
  title: "",
  category: "Books",
  description: "",
  price: "",
  location: "",
};

const emptyRentalRequest = {
  renterName: "",
  email: "",
  startDate: "",
  endDate: "",
};

const emptyItemRequest = {
  requesterName: "",
  email: "",
  title: "",
  category: "Books",
  details: "",
  neededFrom: "",
  neededUntil: "",
  budget: "",
};

const emptyOffer = {
  ownerName: "",
  email: "",
  message: "",
  price: "",
};

const categoryIcons = {
  Books: "📚",
  Electronics: "⌁",
  "Sports Equipment": "🏸",
  Clothing: "✳",
  Tools: "⚒",
  Other: "✦",
};

function App() {
  const [listings, setListings] = useState([]);
  const [rentalRequests, setRentalRequests] = useState([]);
  const [itemRequests, setItemRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [message, setMessage] = useState("");
  const [listingForm, setListingForm] = useState(emptyListing);
  const [rentalForm, setRentalForm] = useState(emptyRentalRequest);
  const [activeListingId, setActiveListingId] = useState(null);
  const [itemRequestForm, setItemRequestForm] = useState(emptyItemRequest);
  const [offerForm, setOfferForm] = useState(emptyOffer);
  const [activeOfferRequestId, setActiveOfferRequestId] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/listings")
      .then((response) => response.json())
      .then(setListings)
      .catch(() => setMessage("Could not connect to the server."));

    fetch("http://localhost:5000/api/requests")
      .then((response) => response.json())
      .then(setRentalRequests)
      .catch(() => setMessage("Could not load rental requests."));

    fetch("http://localhost:5000/api/item-requests")
      .then((response) => response.json())
      .then(setItemRequests)
      .catch(() => setMessage("Could not load item requests."));
  }, []);

  function updateListingForm(event) {
    setListingForm({ ...listingForm, [event.target.name]: event.target.value });
  }

  function updateRentalForm(event) {
    setRentalForm({ ...rentalForm, [event.target.name]: event.target.value });
  }

  function updateItemRequestForm(event) {
    setItemRequestForm({
      ...itemRequestForm,
      [event.target.name]: event.target.value,
    });
  }

  function updateOfferForm(event) {
    setOfferForm({ ...offerForm, [event.target.name]: event.target.value });
  }

  async function submitListing(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(listingForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not post item.");

      setListings((current) => [data, ...current]);
      setListingForm(emptyListing);
      setMessage("Your item is now listed!");
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    }
  }

  async function submitRentalRequest(event, item) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/listings/" + item.id + "/requests",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rentalForm),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send request.");

      setRentalRequests((current) => [data, ...current]);
      setRentalForm(emptyRentalRequest);
      setActiveListingId(null);
      setMessage(
        "Request sent! Rent ₹" +
          data.rentalPrice +
          " + platform fee ₹" +
          data.platformFee +
          " = ₹" +
          data.total +
          "."
      );
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    }
  }

  async function changeRentalStatus(id, status) {
    try {
      const response = await fetch(
        "http://localhost:5000/api/requests/" + id,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      const updated = await response.json();
      if (!response.ok) throw new Error(updated.error || "Could not update request.");

      setRentalRequests((current) =>
        current.map((request) => (request.id === id ? updated : request))
      );
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    }
  }

  async function submitItemRequest(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/item-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemRequestForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not post request.");

      setItemRequests((current) => [data, ...current]);
      setItemRequestForm(emptyItemRequest);
      setMessage("Your item request is posted!");
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    }
  }

  async function submitOffer(event, requestId) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/item-requests/" + requestId + "/offers",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(offerForm),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send offer.");

      setItemRequests((current) =>
        current.map((request) =>
          request.id === requestId ? data.itemRequest : request
        )
      );
      setOfferForm(emptyOffer);
      setActiveOfferRequestId(null);
      setMessage("Your offer has been sent!");
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    }
  }

  async function changeOfferStatus(offerId, status) {
    try {
      const response = await fetch(
        "http://localhost:5000/api/offers/" + offerId,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update offer.");

      setItemRequests((current) =>
        current.map((request) =>
          request.id === data.itemRequest.id ? data.itemRequest : request
        )
      );
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    }
  }

  const filteredListings = listings.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    return matchesSearch && matchesCategory;
  });

  const inputStyle = {
    display: "block",
    width: "100%",
    marginTop: 7,
    padding: "12px 13px",
    border: "1px solid #e1e4ed",
    borderRadius: 9,
    background: "#fcfcfe",
    fontSize: 12,
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-mark">C</span>
          <span>campus<span className="brand-light">rent</span></span>
        </a>

        <nav className="nav-links">
          <a href="#browse">Explore</a>
          <a href="#list-item">List an item</a>
          <a href="#wanted">Request an item</a>
          <a href="#requests">Rentals</a>
        </nav>

        <a className="topbar-cta" href="#list-item">Start sharing <span>↗</span></a>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> MADE FOR CAMPUS LIFE</div>
            <h1>Good stuff<br />gets <span>shared.</span></h1>
            <p className="hero-description">
              Rent what you need from students around you. Save money, lend your
              things, and make campus life a little easier.
            </p>
            <div className="hero-actions">
              <a className="button button-light" href="#browse">Explore items <span>↓</span></a>
              <span className="hero-note">A smarter way to borrow on campus</span>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="hero-circle"><span>✳</span></div>
            <div className="floating-card floating-card-top">
              <span className="floating-icon">📚</span>
              <span><strong>Useful things</strong><small>Right around you</small></span>
            </div>
            <div className="floating-card floating-card-bottom">
              <span className="online-dot" />
              <span><strong>Campus community</strong><small>Share more. Spend less.</small></span>
            </div>
          </div>
          <div className="hero-sparkle sparkle-one">✦</div>
          <div className="hero-sparkle sparkle-two">✧</div>
        </section>

        <div className="quick-stats">
          <div><strong>{listings.length}</strong><span>items to explore</span></div>
          <div className="stat-divider" />
          <div><strong>{categories.length}</strong><span>easy categories</span></div>
          <div className="stat-divider" />
          <div><strong>4%</strong><span>platform fee per rental</span></div>
        </div>

        {message && <div className="message-banner">{message}</div>}

        <section className="content-section list-section" id="list-item">
          <div className="section-heading">
            <div>
              <div className="eyebrow eyebrow-purple">GIVE YOUR ITEMS A SECOND LIFE</div>
              <h2>Have something to share?</h2>
              <p>List an item in a minute. Your fellow students will take it from here.</p>
            </div>
            <div className="heading-decoration">✳</div>
          </div>

          <form className="listing-form" onSubmit={submitListing}>
            <label>Item name
              <input name="title" placeholder="e.g. Scientific calculator" value={listingForm.title} onChange={updateListingForm} required />
            </label>

            <label>Category
              <select name="category" value={listingForm.category} onChange={updateListingForm}>
                {categories.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>

            <label className="form-wide">Description
              <textarea name="description" placeholder="Condition, details, or anything renters should know" value={listingForm.description} onChange={updateListingForm} />
            </label>

            <label>Price per day <span className="label-hint">(₹)</span>
              <input name="price" type="number" min="1" placeholder="40" value={listingForm.price} onChange={updateListingForm} required />
            </label>

            <label>Campus pickup spot
              <input name="location" placeholder="e.g. Main library" value={listingForm.location} onChange={updateListingForm} required />
            </label>

            <div className="form-submit-row">
              <span className="form-note">You can edit or remove your listing later.</span>
              <button className="button button-primary" type="submit">Post your item <span>↗</span></button>
            </div>
          </form>
        </section>

        <section className="content-section browse-section" id="browse">
          <div className="section-heading browse-heading">
            <div>
              <div className="eyebrow eyebrow-purple">THE CAMPUS FINDS</div>
              <h2>Find your next <span className="text-accent">borrow.</span></h2>
              <p>Good finds, fair prices, and pickup spots close to class.</p>
            </div>
            <div className="item-count"><strong>{filteredListings.length}</strong><span>items</span></div>
          </div>

          <div className="filter-bar">
            <div className="search-box">
              <span className="search-icon">⌕</span>
              <input placeholder="Search for a calculator, book, racket..." value={search} onChange={(event) => setSearch(event.target.value)} />
              {search && <button className="clear-search" onClick={() => setSearch("")} aria-label="Clear search">×</button>}
            </div>
            <select className="category-filter" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option>All</option>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>

          {filteredListings.length === 0 ? (
            <div className="empty-state">
              <span>⌕</span><h3>No items found</h3>
              <p>Try another search, or request the item below.</p>
            </div>
          ) : (
            <div className="listing-grid">
              {filteredListings.map((item, index) => (
                <article className="item-card" key={item.id}>
                  <div className={"item-visual visual-" + (index % 4)}>
                    <span className="item-visual-icon">{categoryIcons[item.category] || "✦"}</span>
                    <span className="visual-label">{item.category}</span>
                    <span className="visual-decoration">✳</span>
                  </div>

                  <div className="item-card-body">
                    <div className="item-card-title-row">
                      <h3>{item.title}</h3>
                      <span className="available-tag"><span /> Available</span>
                    </div>
                    <p className="item-description">{item.description || "Ready for its next campus adventure."}</p>
                    <div className="item-meta"><span>⌖</span> {item.location}</div>

                    <div className="item-card-footer">
                      <div className="item-price"><strong>₹{item.price}</strong><span>/ day</span></div>
                      <button className="button button-dark" type="button" onClick={() => {
                        setActiveListingId(activeListingId === item.id ? null : item.id);
                        setRentalForm(emptyRentalRequest);
                        setMessage("");
                      }}>
                        {activeListingId === item.id ? "Close" : "Request item"}
                      </button>
                    </div>

                    {activeListingId === item.id && (
                      <form className="request-form" onSubmit={(event) => submitRentalRequest(event, item)}>
                        <div className="request-form-title">Request this item</div>
                        <input style={inputStyle} name="renterName" placeholder="Your name" value={rentalForm.renterName} onChange={updateRentalForm} required />
                        <input style={inputStyle} name="email" type="email" placeholder="Your email" value={rentalForm.email} onChange={updateRentalForm} required />
                        <div className="date-fields">
                          <label>From<input style={inputStyle} name="startDate" type="date" value={rentalForm.startDate} onChange={updateRentalForm} required /></label>
                          <label>Until<input style={inputStyle} name="endDate" type="date" value={rentalForm.endDate} onChange={updateRentalForm} required /></label>
                        </div>
                        <button className="button button-primary request-submit" type="submit">Send rental request</button>
                      </form>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="content-section wanted-section" id="wanted">
          <div className="section-heading">
            <div>
              <div className="eyebrow eyebrow-purple">LOOKING FOR SOMETHING?</div>
              <h2>Can’t find it? <span className="text-accent">Request it.</span></h2>
              <p>Post what you need. Students who have it can make you an offer.</p>
            </div>
            <div className="heading-decoration">⌕</div>
          </div>

          <form className="listing-form" onSubmit={submitItemRequest}>
            <label>Your name
              <input name="requesterName" placeholder="Your name" value={itemRequestForm.requesterName} onChange={updateItemRequestForm} required />
            </label>
            <label>Your email
              <input name="email" type="email" placeholder="you@example.com" value={itemRequestForm.email} onChange={updateItemRequestForm} required />
            </label>
            <label>Item you need
              <input name="title" placeholder="e.g. Graphing calculator" value={itemRequestForm.title} onChange={updateItemRequestForm} required />
            </label>
            <label>Category
              <select name="category" value={itemRequestForm.category} onChange={updateItemRequestForm}>
                {categories.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
            <label>Needed from
              <input name="neededFrom" type="date" value={itemRequestForm.neededFrom} onChange={updateItemRequestForm} required />
            </label>
            <label>Needed until
              <input name="neededUntil" type="date" value={itemRequestForm.neededUntil} onChange={updateItemRequestForm} required />
            </label>
            <label>Budget per day <span className="label-hint">(₹, optional)</span>
              <input name="budget" type="number" min="1" placeholder="50" value={itemRequestForm.budget} onChange={updateItemRequestForm} />
            </label>
            <label>Details
              <input name="details" placeholder="Any details owners should know" value={itemRequestForm.details} onChange={updateItemRequestForm} />
            </label>
            <div className="form-submit-row">
              <span className="form-note">Owners can reply with their item and price.</span>
              <button className="button button-primary" type="submit">Post item request <span>↗</span></button>
            </div>
          </form>

          <div className="wanted-list">
            {itemRequests.length === 0 && (
              <div className="empty-request">No item requests yet. Post one and help the campus community find what they need.</div>
            )}

            {itemRequests.map((request) => (
              <article className="wanted-card" key={request.id}>
                <div className="wanted-card-head">
                  <span className="wanted-icon">{categoryIcons[request.category] || "✦"}</span>
                  <div className="wanted-card-title">
                    <strong>{request.title}</strong>
                    <span>{request.category} · Requested by {request.requesterName}</span>
                  </div>
                  <span className={"status-pill " + (request.status === "fulfilled" ? "status-accepted" : "")}>
                    {request.status}
                  </span>
                </div>

                <p className="wanted-details">
                  {request.details || "No extra details provided."}
                  {" · "}{request.neededFrom} to {request.neededUntil}
                  {request.budget ? " · Budget ₹" + request.budget + "/day" : ""}
                </p>

                {request.offers && request.offers.length > 0 && (
                  <div className="offer-list">
                    <strong className="offer-list-title">Offers ({request.offers.length})</strong>
                    {request.offers.map((offer) => (
                      <div className="offer-row" key={offer.id}>
                        <div className="offer-person">
                          <strong>{offer.ownerName}</strong>
                          <span>{offer.message || "Item available to rent"}</span>
                        </div>
                        <strong className="offer-price">₹{offer.price}<small>/day</small></strong>
                        <span className={"status-pill status-" + offer.status}>{offer.status}</span>
                        {request.status === "open" && offer.status === "pending" && (
                          <div className="offer-actions">
                            <button className="button button-accept" type="button" onClick={() => changeOfferStatus(offer.id, "accepted")}>Accept offer</button>
                            <button className="button button-decline" type="button" onClick={() => changeOfferStatus(offer.id, "declined")}>Decline</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {request.status === "open" && (
                  <>
                    <button className="button button-dark offer-toggle" type="button" onClick={() => {
                      setActiveOfferRequestId(activeOfferRequestId === request.id ? null : request.id);
                      setOfferForm(emptyOffer);
                    }}>
                      {activeOfferRequestId === request.id ? "Close offer form" : "I have this item"}
                    </button>

                    {activeOfferRequestId === request.id && (
                      <form className="offer-form" onSubmit={(event) => submitOffer(event, request.id)}>
                        <input name="ownerName" placeholder="Your name" value={offerForm.ownerName} onChange={updateOfferForm} required />
                        <input name="email" type="email" placeholder="Your email" value={offerForm.email} onChange={updateOfferForm} required />
                        <input name="price" type="number" min="1" placeholder="Your price per day (₹)" value={offerForm.price} onChange={updateOfferForm} required />
                        <input name="message" placeholder="Message or item details" value={offerForm.message} onChange={updateOfferForm} />
                        <button className="button button-primary" type="submit">Send offer</button>
                      </form>
                    )}
                  </>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="content-section requests-section" id="requests">
          <div className="section-heading">
            <div>
              <div className="eyebrow eyebrow-purple">OWNER DASHBOARD</div>
              <h2>Rental requests</h2>
              <p>Review requests and keep rentals moving.</p>
            </div>
            <div className="item-count"><strong>{rentalRequests.length}</strong><span>requests</span></div>
          </div>

          {rentalRequests.length === 0 ? (
            <div className="empty-request">No rental requests yet. They’ll appear here when someone asks to rent a listed item.</div>
          ) : (
            <div className="request-list">
              {rentalRequests.map((request) => (
                <article className="request-row" key={request.id}>
                  <div className="request-row-icon">↗</div>
                  <div className="request-row-main">
                    <strong>{request.itemTitle}</strong>
                    <span>{request.renterName} · {request.startDate} to {request.endDate}</span>
                  </div>
                  <div className="request-row-total"><strong>₹{request.total}</strong><span>incl. fee</span></div>
                  <span className={"status-pill status-" + request.status}>{request.status}</span>
                  {request.status === "pending" && (
                    <div className="request-actions">
                      <button className="button button-accept" type="button" onClick={() => changeRentalStatus(request.id, "accepted")}>Accept</button>
                      <button className="button button-decline" type="button" onClick={() => changeRentalStatus(request.id, "declined")}>Decline</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="footer">
          <a className="brand footer-brand" href="#home"><span className="brand-mark">C</span><span>campus<span className="brand-light">rent</span></span></a>
          <span>Made for sharing on campus <span className="footer-star">✳</span></span>
        </footer>
      </main>
    </div>
  );
}

export default App;

