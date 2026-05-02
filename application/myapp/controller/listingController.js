const listingModel = require('../model/listingModel.js');

async function viewListing(req, res){
    try {
        const [rows] = await listingModel.getListing();
        return res.status(200).json({
        message: "All active listings displayed",
        listings: rows
        });
    }
    catch (err) {
        console.error('[register]', err);
        return res.status(500).json({ error: 'Server error. Please try again laterRRRRRRRR1.' });
    }
}

async function search(req, res) {
    const {query, tag} = req.query;
    let rows;
    try {
        //URL Query not empty
        if (query) {
            rows = await listingModel.filterQuery(query);
        }
        //Clicking on tag to pull up listings? Frontend decision
        else {
            rows = await listingModel.filterTag(tag);
        }
        //checking if these are truly equal
        if (rows.length === 0) {
        return res.status(404).json({ error: 'No listings found.' });
        }
        return res.status(200).json({ listings: rows });
    }
    catch (err) {
        console.error('[listings search]', err);
        return res.status(500).json({ error: 'Server error. Please try again later2.' });
    }
}

async function idSearch(req, res){
    const listingId = parseInt(req.params.id, 10);

    //If listing ID is null, error message
    if (isNaN(listingId)) {
        return res.status(400).json({ error: 'Invalid listing ID.' });
    }

  try {
    const [rows] = await listingModel.idQuery(listingId);
    if (rows.length === 0) {
    return res.status(404).json({ error: 'Listing not found.' });
    }
    return res.status(200).json({ listing: rows[0] });
  }
  catch (err) {
    console.error('[listings GET one]', err);
    return res.status(500).json({ error: 'Server error. Please try again later3.' });
  }
}

async function createListing(req, res) { 
  //Has issues when the "status" in model function is set to "Pending"
  //http://54.177.182.16:3000/listings/696977 is a valid item, but does not show up in display all items
  const { seller_id, title, description, tags, price, condition } = req.body;

  if (!seller_id || !title || !description || !price || !condition) {
    return res.status(400).json({ error: 'seller_id, title, description, price, and condition are required.' });
  }

  try {
    const [result] = await listingModel.createListing(seller_id, title, description, tags, price, condition);
    return res.status(201).json({
      message: 'Listing created successfully.',
      listing_id: result.insertId,
      seller_id,
      title,
      description,
      tags: tags,
      price,
      condition,
      status: 'Active'
    });
  } catch (err) {
    console.error('[createListing]', err);
    return res.status(500).json({ error: 'Server error. Please try again later.' });
  }
}

async function updateStatus(req, res) {
  const listingId = parseInt(req.params.id, 10);
  const { status } = req.body;
  const allowed = ['Active', 'Sold', 'Pending'];

  if (isNaN(listingId)) return res.status(400).json({ error: 'Invalid listing ID.' });
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status.' });

  try {
    await listingModel.updateStatus(listingId, status);
    return res.status(200).json({ message: 'Status updated.', listing_id: listingId, status });
  } catch (err) {
    console.error('[updateStatus]', err);
    return res.status(500).json({ error: 'Server error.' });
  }
}

    module.exports = {viewListing, search, idSearch, createListing, updateStatus}
