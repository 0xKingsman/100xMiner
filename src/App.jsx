import React, { useState, useEffect } from 'react';
import { ShoppingCart, Zap, TrendingUp, Shield, Check, Loader } from 'lucide-react';

export default function MinerWebsite() {
  const [showCheckout, setShowCheckout] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    telegram: '',
    token: 'USDT',
    network: 'ethereum',
    creatorCode: '',
    transactionLink: ''
  });
  const [prices, setPrices] = useState({
    ETH: 0,
    BNB: 0,
    SOL: 0
  });
  const [discount, setDiscount] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeApplied, setCodeApplied] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [isApplyingCode, setIsApplyingCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch real-time prices
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum,binancecoin,solana&vs_currencies=usd');
        const data = await response.json();
        setPrices({
          ETH: data.ethereum.usd,
          BNB: data.binancecoin.usd,
          SOL: data.solana.usd
        });
      } catch (error) {
        console.error('Error fetching prices:', error);
      }
    };
    
    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const networks = {
    ethereum: 'Ethereum',
    base: 'Base',
    polygon: 'Polygon',
    arbitrum: 'Arbitrum',
    bnb: 'BNB Chain',
    optimism: 'Optimism',
    solana: 'Solana'
  };

  const tokens = ['ETH', 'USDC', 'USDT', 'BNB', 'SOL'];

  const getWalletAddress = () => {
    return formData.network === 'solana' 
      ? '24QhSA8vUDYWxQtHbkYePpPfHGzn7fttyBbEQdk3PmDy'
      : '0x8052459E27431aF826217366000081F30e36F5f1';
  };

  const calculateAmount = () => {
    const basePrice = 200;
    const discountedPrice = basePrice * (1 - discount / 100);
    
    if (['USDC', 'USDT'].includes(formData.token)) {
      return discountedPrice.toFixed(2);
    }
    
    const tokenPrice = prices[formData.token];
    if (!tokenPrice) return '...';
    
    return (discountedPrice / tokenPrice).toFixed(6);
  };

  const applyCreatorCode = async () => {
    if (!codeInput.trim()) {
      setCodeError('Please enter a creator code');
      return;
    }

    setIsApplyingCode(true);
    setCodeError('');

    try {
      // Call Netlify Function to validate code
      const response = await fetch('/.netlify/functions/validate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: codeInput.toUpperCase() })
      });

      const data = await response.json();

      if (data.valid) {
        setDiscount(data.discount);
        setFormData({ ...formData, creatorCode: codeInput.toUpperCase() });
        setCodeApplied(true);
        setCodeError('');
      } else {
        setCodeError('Invalid creator code');
        setDiscount(0);
        setCodeApplied(false);
      }
    } catch (error) {
      setCodeError('Error validating code. Please try again.');
      console.error('Error:', error);
    } finally {
      setIsApplyingCode(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.transactionLink) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      // Submit order to Google Sheets via Netlify Function
      const orderData = {
        timestamp: new Date().toISOString(),
        name: formData.name,
        email: formData.email,
        phone: formData.phone || 'N/A',
        telegram: formData.telegram || 'N/A',
        token: formData.token,
        network: formData.network,
        amount: calculateAmount(),
        walletAddress: getWalletAddress(),
        transactionLink: formData.transactionLink,
        creatorCode: formData.creatorCode || 'N/A',
        discount: discount,
        finalPrice: (200 * (1 - discount / 100)).toFixed(2),
        status: 'Pending'
      };

      const response = await fetch('/.netlify/functions/submit-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        setShowSuccess(true);
      } else {
        alert('Error submitting order. Please try again or contact support.');
      }
    } catch (error) {
      alert('Error submitting order. Please try again.');
      console.error('Error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const testimonials = [
    { name: "Alex M.", text: "ROI in 3 months! This miner is a beast. Highly recommend!", rating: 5 },
    { name: "Sarah K.", text: "Easy setup, great support team. Mining BTC daily.", rating: 5 },
    { name: "Mike R.", text: "Best investment I made this year. 100% legit.", rating: 5 }
  ];

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Congratulations! 🎉</h2>
          <p className="text-gray-600 mb-6">
            Your order has been received! We'll verify your payment and deliver your 100xMiner to your email {formData.telegram && 'and Telegram'} within 1-2 hours.
          </p>
          <p className="text-sm text-gray-500">
            Order details sent to: {formData.email}
          </p>
          <button
            onClick={() => {
              setShowSuccess(false);
              setShowCheckout(false);
              setFormData({
                name: '', phone: '', email: '', telegram: '',
                token: 'USDT', network: 'ethereum', creatorCode: '', transactionLink: ''
              });
              setCodeInput('');
              setDiscount(0);
              setCodeApplied(false);
            }}
            className="mt-6 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (showCheckout) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 py-12 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
          <button
            onClick={() => setShowCheckout(false)}
            className="text-gray-600 hover:text-gray-800 mb-6"
          >
            ← Back
          </button>
          
          <h2 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="+1 234 567 8900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telegram (Optional)
              </label>
              <input
                type="text"
                value={formData.telegram}
                onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="@username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Creator Code (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.toUpperCase());
                    setCodeError('');
                  }}
                  disabled={codeApplied}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100"
                  placeholder="Enter code"
                />
                <button
                  onClick={applyCreatorCode}
                  disabled={codeApplied || isApplyingCode}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium flex items-center gap-2"
                >
                  {isApplyingCode ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Checking...
                    </>
                  ) : codeApplied ? (
                    '✓ Applied'
                  ) : (
                    'Apply'
                  )}
                </button>
              </div>
              {codeError && (
                <p className="text-red-600 text-sm mt-2">{codeError}</p>
              )}
              {codeApplied && (
                <p className="text-green-600 text-sm mt-2">✓ {discount}% discount applied!</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Token *
                </label>
                <select
                  value={formData.token}
                  onChange={(e) => setFormData({ ...formData, token: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {tokens.map(token => (
                    <option key={token} value={token}>{token}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Network *
                </label>
                <select
                  value={formData.network}
                  onChange={(e) => setFormData({ ...formData, network: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {Object.entries(networks).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-800 mb-3">Payment Instructions</h3>
              <p className="text-sm text-gray-600 mb-3">
                Send exactly <span className="font-bold text-purple-600 text-lg">{calculateAmount()} {formData.token}</span> to:
              </p>
              <div className="bg-white p-3 rounded border border-gray-300 break-all text-sm font-mono">
                {getWalletAddress()}
              </div>
              {discount > 0 && (
                <p className="text-green-600 text-sm mt-2 font-medium">
                  Original: ${200} | You pay: ${(200 * (1 - discount / 100)).toFixed(2)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transaction Link/Hash *
              </label>
              <input
                type="text"
                value={formData.transactionLink}
                onChange={(e) => setFormData({ ...formData, transactionLink: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Paste transaction link or hash"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-lg font-semibold text-lg hover:shadow-xl transform hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Order'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4">
            100x<span className="text-purple-400">Miner</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Enterprise-Grade Crypto BruteForce Software
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-16">
          <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="/product.png"
              alt="100xMiner Pro - Premium Crypto Mining Software"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="text-white">
            <h2 className="text-4xl font-bold mb-6">Premium BTC Bruteforce Tool</h2>
            <p className="text-lg text-gray-300 mb-6">
              The only tool that can make you rich! Built for efficiency, designed for profit.
            </p>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold">Highest Farm Rate</h3>
                  <p className="text-gray-400">Maximum efficiency (Approx 100 trillion keys/day)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold">Enterprise Security</h3>
                  <p className="text-gray-400">Farms offline with local memory</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Zap className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold">Cost Efficient</h3>
                  <p className="text-gray-400">No running costs</p>
                </div>
              </div>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-5xl font-bold">$200</span>
              <span className="text-gray-400 line-through text-2xl">$399</span>
            </div>

            <button
              onClick={() => setShowCheckout(true)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-2xl transform hover:scale-105 transition flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-6 h-6" />
              Buy Now
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mb-16">
          <h2 className="text-4xl font-bold text-white text-center mb-12">
            What Our Customers Say
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-yellow-400 text-xl">★</span>
                  ))}
                </div>
                <p className="text-gray-300 mb-4">"{testimonial.text}"</p>
                <p className="text-white font-semibold">- {testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-4xl font-bold text-white text-center mb-8">
            Watch Our Demo
          </h2>
          <p className="text-gray-300 text-center mb-8 text-lg">
            See 100xMiner in action and get all your questions answered
          </p>
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <iframe
              className="absolute top-0 left-0 w-full h-full rounded-2xl shadow-2xl"
              src="https://www.youtube.com/embed/oMYZ6kDOYgo"
              title="100xMiner Demo"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>

        <div className="text-center text-gray-400 py-8">
          <p>© 2024 100xMiner. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
