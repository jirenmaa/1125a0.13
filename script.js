document.addEventListener("DOMContentLoaded", () => {
  const animateTextElements = (selector, splitBy) => {
    const textContainers = document.querySelectorAll(selector);
    let radius = 200; // push radius
    const maxDisplacement = 300;
    const colorRadiusFactor = 1.5; // color radius multiplier

    // scroll up/down to adjust the push radius
    document.addEventListener("wheel", (e) => {
      if (e.deltaY < 0) radius = Math.min(radius + 20, 600);
      else radius = Math.max(radius - 20, 50);
      console.log("Radius:", radius);
    });

    let mouseX = 0,
      mouseY = 0;
    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    textContainers.forEach((textContainer) => {
      let elements = [];

      if (splitBy === "words") {
        elements = textContainer.textContent.trim().split(/\s+/);
      } else if (splitBy === "letters") {
        const words = textContainer.textContent.trim().split(/\s+/);

        words.forEach((word, i) => {
          //   for (const char of word) {
          //     elements.push(char);
          //   }
          //   if (i < words.length - 1) {
          //     elements.push(" "); // placeholder for space
          //   }

          for (let j = 0; j < word.length; j++) {
            elements.push(word[j]);
          }

          if (i < words.length - 1) {
            elements.push(" "); // add space between words
          }
        });
      }

      textContainer.textContent = "";
      const animatedElements = [];

      elements.forEach((el, i) => {
        const span = document.createElement("span");
        span.textContent = el;
        span.style.display = "inline-block";
        span.style.transition = "color 0.15s linear, transform 0.1s ease-out";
        textContainer.appendChild(span);

        animatedElements.push({
          element: span,
          originalX: 0,
          originalY: 0,
          currentX: 0,
          currentY: 0,
          targetX: 0,
          targetY: 0,
        });

        // add space for words split
        if (splitBy === "words" && i < elements.length - 1) {
          textContainer.appendChild(document.createTextNode(" "));
        }

        // add space for letters split
        if (splitBy === "letters" && el === " ") {
          textContainer.appendChild(document.createTextNode(" "));
        }
      });

      // measure initial layout
      setTimeout(() => {
        animatedElements.forEach((el) => {
          const rect = el.element.getBoundingClientRect();
          el.originalX = rect.left + rect.width / 2;
          el.originalY = rect.top + rect.height / 2;
        });
      }, 100);

      document.addEventListener("mousemove", () => {
        animatedElements.forEach((el) => {
          const dx = el.originalX - mouseX;
          const dy = el.originalY - mouseY;
          const distance = Math.sqrt(dx * dx + dy * dy) || 0.0001;

          if (distance < radius) {
            const force = (1 - distance / radius) * maxDisplacement;
            el.targetX = (dx / distance) * force;
            el.targetY = (dy / distance) * force;
          } else {
            el.targetX = 0;
            el.targetY = 0;
          }
        });
      });

      const animate = () => {
        const lerp = 0.12;
        const colorRadius = radius * colorRadiusFactor;

        animatedElements.forEach((el) => {
          // move smoothly
          el.currentX += (el.targetX - el.currentX) * lerp;
          el.currentY += (el.targetY - el.currentY) * lerp;
          el.element.style.transform = `translate(${el.currentX}px, ${el.currentY}px)`;

          // compute color based on visual distance
          const actualX = el.originalX + el.currentX;
          const actualY = el.originalY + el.currentY;
          const dx = actualX - mouseX;
          const dy = actualY - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < colorRadius) {
            const t = Math.min(dist / colorRadius, 1);
            // transition from red (255, 80, 80) to orange (255, 165, 0)
            const r = 255;
            const g = Math.round(80 + (165 - 80) * t);
            const b = Math.round(80 - 80 * t);
            el.element.style.color = `rgb(${r}, ${g}, ${b})`;
          } else {
            el.element.style.color = "#fff";
          }
        });

        requestAnimationFrame(animate);
      };

      animate();
    });
  };

  // Run animation for text groups
  animateTextElements(".anime-text", "words");
  animateTextElements(".anime-header", "letters");
});
