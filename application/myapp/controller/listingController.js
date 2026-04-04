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
        if (query) {
            rows = await listingModel.filterQuery(query);
        }
        else {
            rows = await listingModel.filterTag(tag);  
        }
        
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

module.exports = {viewListing, search}
