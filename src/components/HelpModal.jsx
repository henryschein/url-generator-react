import React from 'react';
import { Modal, Accordion } from 'react-bootstrap';
import './HelpModal.css';

const HelpModal = ({ show, onHide }) => (
  <Modal show={show} onHide={onHide} size="lg" centered scrollable className="help-modal">
    <Modal.Header closeButton>
      <Modal.Title as="h2">Help</Modal.Title>
    </Modal.Header>

    <Modal.Body>
      <p>
        URL-GENius builds GA4-tagged links for Henry Schein marketing campaigns, for both OneWeb and GEP.
      </p>

      <h3>Getting started</h3>
      <ol>
        <li>Choose <strong>OneWeb</strong> or <strong>GEP</strong>, then your country.</li>
        <li>Check the <strong>Page URL</strong>. A default is filled in for you.</li>
        <li>Fill in <strong>Date</strong>, <strong>Project Name</strong>, <strong>Job Number</strong> and <strong>Division</strong>.</li>
        <li>In <strong>Filters</strong>, check the channels you need.</li>
        <li>Copy one link, or use <strong>Copy All</strong>. Test your links before they go live.</li>
      </ol>

      <h3>Common questions</h3>
      <Accordion flush>
        <Accordion.Item eventKey="missing">
          <Accordion.Header as="h4">Why isn't my link showing up?</Accordion.Header>
          <Accordion.Body>
            <ul>
              <li>Every link needs a Page URL and at least one channel checked in Filters.</li>
              <li>Tagged links also need Date, Project Name, Job Number and Division.</li>
              <li>Email links need the Marketo Folder name.</li>
              <li>Nxtbook and External QR codes need QR Code Content.</li>
              <li>Website Linking Agreement links need a Vendor Name.</li>
              <li>Trade Publication links need a Trade Publication Name.</li>
              <li>Dynamic Yield links are available for GEP only.</li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="import">
          <Accordion.Header as="h4">Can I start from an existing link?</Accordion.Header>
          <Accordion.Body>
            <p>
              Yes. Paste a tagged link into <strong>Page URL</strong> and the form fills itself in. If
              something can't be matched, or would replace what you've entered, you'll be asked first. Use{' '}
              <strong>Undo</strong> under the field to go back.
            </p>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="generic">
          <Accordion.Header as="h4">What is a Generic (Untagged) link?</Accordion.Header>
          <Accordion.Body>
            <p>
              A link without GA4 tracking. It only needs a Page URL, and still includes item codes if you
              enter them. On OneWeb, it also includes your promo code, pricing and division.
            </p>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="items">
          <Accordion.Header as="h4">How do I enter item codes?</Accordion.Header>
          <Accordion.Body>
            <p>Separate them with commas:</p>
            <p><code>5702440,1126402,1126403</code></p>
            <p>
              US codes have 7 digits. Other countries use different formats, and the note under the field
              shows the right one for the country you chose.
            </p>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="job">
          <Accordion.Header as="h4">What should a job number look like?</Accordion.Header>
          <Accordion.Body>
            <p>Use the Lytho job number. It includes at least two letters in a row and ends with four digits:</p>
            <p><code>26DS2931</code> or <code>26DSLandingPage4234</code></p>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="marketo">
          <Accordion.Header as="h4">What is the Marketo Folder?</Accordion.Header>
          <Accordion.Body>
            <p>
              The full Marketo folder name, required for Email and Email Featured Banner links. It is used
              as the campaign name in place of the date, project and job number.
            </p>
            <p><code>EM-20240710-MedicomSterilization-12097-FL-DNTL</code></p>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="qr">
          <Accordion.Header as="h4">How do I make a QR code?</Accordion.Header>
          <Accordion.Body>
            <ol>
              <li>
                Under <strong>QR Code</strong> in Filters, check <strong>Nxtbook</strong> or{' '}
                <strong>External</strong> for a tracked code, or <strong>Generic (Untagged)</strong> for one
                without tracking.
              </li>
              <li>For a tracked code, fill in QR Code Content with the product or category, such as Alloys.</li>
              <li>Select the <strong>QR</strong> button next to the link to set the color and logo, then download it.</li>
            </ol>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="platforms">
          <Accordion.Header as="h4">What's the difference between OneWeb and GEP?</Accordion.Header>
          <Accordion.Body>
            <p>They are two Henry Schein website platforms that build links differently.</p>
            <ul>
              <li><strong>OneWeb</strong> uses .aspx product pages and supports promo codes and pricing.</li>
              <li><strong>GEP</strong> uses search pages, with item codes in the page address.</li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="utm">
          <Accordion.Header as="h4">What do the UTM tags mean?</Accordion.Header>
          <Accordion.Body>
            <dl>
              <dt><code>utm_source</code></dt>
              <dd>Where the visit came from, such as Google or Meta</dd>
              <dt><code>utm_medium</code></dt>
              <dd>The type of channel, such as email or cpc</dd>
              <dt><code>utm_campaign</code></dt>
              <dd>Date, project and job number, or the Marketo folder for email</dd>
              <dt><code>utm_content</code></dt>
              <dd>The specific link or ad</dd>
              <dt><code>utm_term</code></dt>
              <dd>The division</dd>
            </dl>
            <p>
              <a href="https://support.google.com/analytics/answer/10917952" target="_blank" rel="noopener noreferrer">
                Read Google's guide to UTM tags
              </a>
            </p>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </Modal.Body>
  </Modal>
);

export default HelpModal;
