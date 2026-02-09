import React from 'react';
import './NFTCard.css';

interface NFTCardProps {
  backgroundImage: string;
  title: string;
  currentBid: number;
  timeLeft: string;
}

const NFTCard: React.FC<NFTCardProps> = ({
  backgroundImage,
  title,
  currentBid,
  timeLeft,
}) => {
  return (
    <div className="nft-card">
      <div className="nft-card-media">
        <div className="nft-card-mediaInner" style={{ backgroundImage }}>
          <div className="time-left">{timeLeft}</div>
        </div>
      </div>
      <div className="nft-card-content">
        <h3 className="nft-card-title">{title}</h3>

        <div className="nft-bottom">
          <div className="nft-bid">
            <div className="nft-bid-label">Current bid</div>
            <div className="nft-bid-value">
              <span className="bid-icon" aria-hidden="true">
                
              </span>
              <span>{currentBid}</span>
            </div>
          </div>

          <button className="place-bid-btn" type="button">
            PLACE BID
          </button>
        </div>
      </div>
    </div>
  );
};

export default NFTCard;

