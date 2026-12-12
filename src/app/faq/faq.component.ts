
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.scss']
})
export class FaqComponent {

  activeIndex: number | null = null;
  searchTerm = '';

  /** Aligned with nizamjewellers.in (Dec 2026). */
  faqs: FaqItem[] = [

    // OUR JEWELLERY
    {
      category: 'Our jewellery',
      question: 'Who is Nizam Jewellers?',
      answer:
        'We are a jewellery workshop in Mira Road, Mumbai. For more than 20 years we have made diamond and gold jewellery ourselves — from the first design to the final polish — not a showroom that buys ready-made pieces from a factory.',
    },
    {
      category: 'Our jewellery',
      question: 'Who have you made jewellery for?',
      answer:
        'For 15 to 20 years, our workshop worked entirely for export, making jewellery to international quality standards for buyers in New York, Dubai, Kuwait and Sint Maarten in the Caribbean. Now we offer the same craftsmanship directly to customers across India.',
    },
    {
      category: 'Our jewellery',
      question: 'Do you manufacture your jewellery?',
      answer:
        'Yes. Design on CAD, casting, setting, finishing and polishing all happen in our own workshop. You are buying from the makers.',
    },
    {
      category: 'Our jewellery',
      question: 'Is your gold hallmarked? What is HUID?',
      answer:
        'Yes. Every gold piece of 2 grams and above carries a BIS hallmark with three marks: the BIS logo, the purity (for example 18K750), and a 6-digit HUID code that is unique to that one piece. Type the HUID into the free BIS Care app to see its purity, the type of jewellery, our details and the centre that tested it. Pieces under 2 grams are exempt from hallmarking under government rules. Hallmarking covers all our purities: 9K, 14K and 18K.',
    },
    {
      category: 'Our jewellery',
      question: 'Are your diamonds certified?',
      answer:
        'We offer both. Our standard diamonds are non-certified and carefully graded by our own master jewellers, which keeps the price lower. If you would like a certificate, we arrange GIA for natural diamonds and IGI for laboratory-grown diamonds. The certification charge is added to your quote, and you choose before we begin.',
    },
    {
      category: 'Our jewellery',
      question: 'What is the difference between certified and non-certified diamonds?',
      answer:
        'A certified diamond has been graded by an independent laboratory (GIA for natural, IGI for laboratory-grown) and comes with a certificate for its cut, colour, clarity and carat. Non-certified diamonds are graded in-house by our master jewellers. We recommend certified stones for centre diamonds, and premium in-house graded diamonds for small accent stones such as micro-set halos, which avoids lab fees on tiny stones.',
    },
    {
      category: 'Our jewellery',
      question: 'Is a laboratory-grown diamond fake, or the same as American diamond?',
      answer:
        'Neither. A laboratory-grown diamond is real diamond: same carbon, same hardness (10), same sparkle as a mined stone — it is grown in a lab instead of the earth, so it costs less for the same size and quality. “American diamond” is cubic zirconia (CZ), a look-alike that is not diamond and dulls over time. We do not sell CZ as diamond. Your WhatsApp quote and GST invoice always say whether the stones are natural or laboratory-grown.',
    },
    {
      category: 'Our jewellery',
      question: 'Can I choose the diamond size and shape?',
      answer:
        'Yes. Size is chosen to suit your design and budget, and our Diamond size tool on this website shows how big each size really is on your screen. Depending on the design, you can also choose shapes such as round, oval and square.',
    },

    // PRICING & ORDERS
    {
      category: 'Pricing & orders',
      question: 'How is the price calculated?',
      answer:
        "Your quote is the sum of four parts, which we explain on WhatsApp before you pay: gold (purity × weight × that day's gold rate), diamonds or gemstones, making charges, and GST. Optional GIA or IGI certificates are extra if you ask for them. A 50% advance confirms the order and locks that day's gold rate so later market moves do not change your gold price.",
    },
    {
      category: 'Pricing & orders',
      question: 'Do you have hidden charges?',
      answer:
        'No. The WhatsApp quote lists gold, stones, making charges and GST. If a diamond certificate or a special stone will add cost, we tell you before you pay the advance — nothing extra appears later as a surprise.',
    },
    {
      category: 'Pricing & orders',
      question: 'Can I get a quote before ordering?',
      answer:
        'Yes. Message us the design name or code (or a photo of your idea) on WhatsApp. We send a quote first. You only pay when you are happy with the numbers.',
    },
    {
      category: 'Pricing & orders',
      question: 'How do I place an order?',
      answer:
        'Open any design and tap Get Custom Price on WhatsApp, or fill the Design your own form. WhatsApp opens with the details already filled in. We then confirm gold, diamonds, size, price and the 50% advance.',
    },
    {
      category: 'Pricing & orders',
      question: 'How can I pay?',
      answer:
        "By UPI or bank transfer. A 50% advance confirms your order and locks the day's gold rate, so later price changes do not affect you. The balance is paid before dispatch. You receive a proper GST invoice with your order. For your safety, we share payment details only from our official WhatsApp number, +91 86554 31567. Please do not pay to any other number or account claiming to be us.",
    },
    {
      category: 'Pricing & orders',
      question: 'Can I customise an existing design?',
      answer:
        'Yes. Depending on the design, you can change the diamond size and shape, gold colour, purity and more.',
    },
    {
      category: 'Pricing & orders',
      question: 'Why are the weights approximate?',
      answer:
        'Every piece is cast, filed, set and polished by hand, and each step changes the gold weight slightly. Diamonds of the same size also vary a little in carat weight. The weights shown are close estimates for the design. The exact gold and diamond weights are measured once your piece is finished and shown on your invoice, and your final bill is worked out on those weights.',
    },
    {
      category: 'Pricing & orders',
      question: 'How long does it take to make my jewellery?',
      answer:
        'Most pieces leave the workshop in 1 to 2 weeks after we receive your 50% advance. A fully custom design, or a certified diamond we source for you, can take longer — we give you a date when you order. Courier time (usually a few days after the piece is ready) is on top of making time. Message us your city and pin code if you want a delivery estimate.',
    },
    {
      category: 'Pricing & orders',
      question: 'Can I make changes after ordering?',
      answer:
        'Message us as soon as you can. Small changes (ring size, gold colour) are often possible before casting. After the piece is set or polished, a change may mean extra cost, extra time, or may not be possible. We will tell you honestly before we go ahead.',
    },

    // RETURNS & DELIVERY
    {
      category: 'Returns & delivery',
      question: 'Do you buy back jewellery bought from you?',
      answer:
        "Yes, for life. Bring the piece with its original invoice (and certificate, if it has one) at any time. We pay 100% of the gold value at the day's gold rate, based on its net gold weight and purity, plus 75% of our current price for the same diamonds, for natural, colour-treated and laboratory-grown diamonds alike. Making charges and GST are not refundable. The piece is checked and tested, and all stones must be present.",
    },
    {
      category: 'Returns & delivery',
      question: 'What is your return policy for bespoke jewellery?',
      answer:
        'Bespoke means we make the piece from scratch from your idea or sketch — not a catalogue design. Those pieces cannot be returned for a change of mind. If there is a manufacturing defect, or the finished piece does not match what we agreed, message us on WhatsApp within 7 days of delivery. We repair or remake it in our workshop within 15 days of receiving it back.',
    },
    {
      category: 'Returns & delivery',
      question: 'Can I return customised jewellery?',
      answer:
        'Customised means you started with a catalogue design and changed something — for example gold purity, colour or diamond type. You cannot return it for a change of mind. If there is a manufacturing or structural flaw, tell us within 7 days of delivery and we will repair or resolve it within 15 days of receiving the piece back.',
    },
    {
      category: 'Returns & delivery',
      question: 'How will my jewellery be delivered?',
      answer:
        'Through Sequel Logistics, a specialist jewellery courier. The piece is packed in our workshop, insured in transit, and sent after the balance is paid. Message us your city and pin code for a delivery time once the piece is ready.',
    },
    {
      category: 'Returns & delivery',
      question: 'Do you deliver across India?',
      answer:
        'Yes. We deliver across India through Sequel Logistics, and every parcel is insured in transit. Message us your city and pin code, and we will confirm the delivery time for your order.',
    },
  ];

  get filteredFaqs(): FaqItem[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.faqs;
    }

    return this.faqs.filter(faq =>
      faq.question.toLowerCase().includes(search) ||
      faq.answer.toLowerCase().includes(search) ||
      faq.category.toLowerCase().includes(search)
    );
  }

  toggleFaq(index: number): void {
    this.activeIndex =
      this.activeIndex === index ? null : index;
  }
}